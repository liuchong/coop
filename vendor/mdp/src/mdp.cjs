/*!
 * MDP/0.0.1 解析器 + 编码器 + MDS/0.1 校验器 —— 对照 0001-specification.md / SCHEMA.md 实现
 * 标题两级分块 + 键值列表无限嵌套 + 表格容器挂载 + 单列表格标量数组；
 * 单遍行扫描状态机，零依赖，浏览器（window.MDP）与 Node（require）通用。
 * 合规性以仓库 tests/ 用例集为准。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDP = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function MdpError(code, line, detail) {
    var err = new Error(code + ' (line ' + line + '): ' + detail);
    err.code = code;
    err.line = line;
    return err;
  }

  /* ---------- 词法辅助 ---------- */

  function leadingSpaces(line) {
    var n = 0;
    while (n < line.length && line.charAt(n) === ' ') n++;
    return n;
  }
  function indentLevel(line) { return Math.floor(leadingSpaces(line) / 2); }
  function indentHasTab(line) {
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (c === '\t') return true;
      if (c !== ' ') return false;
    }
    return false;
  }

  function matchHeading(line) {
    var indent = leadingSpaces(line);
    if (indent > 3) return null;
    var s = line.slice(indent);
    var m = s.match(/^(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/);
    if (!m) return null;
    var title = (m[2] || '').replace(/[ \t]+#+$/, '');
    if (/^#+$/.test(title)) title = '';
    return [m[1].length, title.trim()];
  }

  function matchKvItem(line) {
    var s = line.slice(leadingSpaces(line));
    return s.startsWith('- ') ? s.slice(2) : null;
  }

  var PIPE_RE = /\|.*\|\s*$/;
  function isPipeLine(line) {
    var s = line.slice(leadingSpaces(line));
    return s.length >= 2 && s.charAt(0) === '|' && PIPE_RE.test(s);
  }

  function splitRow(line) {
    var s = line.slice(leadingSpaces(line));
    var cells = [], cur = '', i, c;
    for (i = 1; i < s.length; i++) {          // 跳过行首 |
      c = s.charAt(i);
      if (c === '\\' && s.charAt(i + 1) === '|') { cur += '|'; i++; }
      else if (c === '|') { cells.push(cur); cur = ''; }
      else cur += c;
    }
    return cells.map(function (x) { return x.trim(); });
  }

  var SEP_CELL_RE = /^:?-+:?$/;
  function isSeparatorLine(line) {
    if (!isPipeLine(line)) return false;
    var cells = splitRow(line);
    return cells.length > 0 && cells.every(function (c) { return SEP_CELL_RE.test(c); });
  }

  function matchFenceOpen(line) {
    var m = line.match(/^ {0,3}(`{3,}|~{3,})/);
    return m ? { ch: m[1].charAt(0), len: m[1].length } : null;
  }
  function isFenceClose(line, fence) {
    var re = new RegExp('^ {0,3}' + (fence.ch === '`' ? '`' : '~') +
      '{' + fence.len + ',}[ \t]*$');
    return re.test(line);
  }

  /* ---------- §5 类型系统 ---------- */

  var ESCAPES = { '"': '"', '\\': '\\', n: '\n', t: '\t', r: '\r' };
  var NUMBER_RE = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

  function unquote(s) {
    return s.replace(/\\(.)/g, function (m, c) {
      return Object.prototype.hasOwnProperty.call(ESCAPES, c) ? ESCAPES[c] : '\\' + c;
    });
  }

  function typeValue(raw) {
    if (raw === '') return null;
    if (raw.length >= 2 && raw.charAt(0) === '"' && raw.charAt(raw.length - 1) === '"')
      return unquote(raw.slice(1, -1));
    if (NUMBER_RE.test(raw)) return parseFloat(raw);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw === 'null') return null;
    if (raw === '{}') return {};
    if (raw === '[]') return [];
    return raw;
  }

  function parseKvRest(rest) {
    var idx = rest.indexOf(': ');
    if (idx >= 0) {
      return { key: rest.slice(0, idx).trim(), value: typeValue(rest.slice(idx + 2).trim()), bare: false };
    }
    if (rest.charAt(rest.length - 1) === ':') {
      return { key: rest.slice(0, -1).trim(), value: null, bare: true };
    }
    return null; // 不匹配键值文法 -> 注释
  }

  /* ---------- 主解析流程（§6 参考解析流程） ---------- */

  function parse(text) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);   // §10 BOM
    var lines = text.split(/\r\n|\r|\n/);

    // 标题树（固定两级）：node = { kind, obj, arr, children }
    function newSection() { return { kind: 'fresh', obj: {}, arr: null, children: [] }; }
    var root = newSection();
    // 标题上下文：null=root, [h1Idx], [h1Idx, h2Idx]
    var ctx = null;
    // 嵌套栈：frames = [{ itemLevel, key, kind, obj, arr }]，栈底为当前段落的基帧
    var stack = [newFrame(0, '')];
    var pending = null; // { level, key } —— `- key:` 未决容器
    var fence = null;

    function newFrame(itemLevel, key) { return { itemLevel: itemLevel, key: key, kind: 'fresh', obj: {}, arr: null }; }
    function sectionAt(c) {
      if (c === null) return root;
      if (c.length === 1) return root.children[c[0]].sec;
      return root.children[c[0]].sec.children[c[1]].sec;
    }
    function frameValue(f) { return (f.kind === 'list' || f.kind === 'elements') ? f.arr : f.obj; }
    function insertKv(frame, key, v, ln) {
      if (frame.kind === 'list' || frame.kind === 'elements') throw MdpError('MDP-E002', ln, 'kv inside list body');
      if (frame.kind === 'fresh') frame.kind = 'object';
      if (Object.prototype.hasOwnProperty.call(frame.obj, key))
        throw MdpError('MDP-E003', ln, 'duplicate key: ' + key);
      frame.obj[key] = v;
    }
    function foldPop(ln) {
      var f = stack.pop();
      var parent = stack[stack.length - 1];
      if (f.key === '') {
        // 匿名帧 = 数组元素；内容为空 → 元素为 null（§4.6）
        var v = f.kind === 'fresh' ? null : frameValue(f);
        if (parent.kind === 'fresh') { parent.kind = 'elements'; parent.arr = []; }
        if (parent.kind !== 'elements') throw MdpError('MDP-E002', ln, 'element mixed with kv/table');
        parent.arr.push(v);
        return;
      }
      insertKv(parent, f.key, frameValue(f), ln);
    }
    function resolvePendingNull(ln) {
      if (pending) {
        insertKv(stack[stack.length - 1], pending.key, null, ln);
        pending = null;
      }
    }
    function flushContext(ln) {
      resolvePendingNull(ln);
      while (stack.length > 1) foldPop(ln);
      var base = stack[0];
      var sec = sectionAt(ctx);
      sec.kind = base.kind;
      sec.obj = base.obj;
      sec.arr = base.arr;
      stack = [newFrame(0, '')];
      pending = null;
    }
    function finalize(sec) {
      if (sec.kind === 'list' || sec.kind === 'elements') return sec.arr;
      var out = sec.obj;
      sec.children.forEach(function (c) { out[c.name] = finalize(c.sec); });
      return out;
    }
    function consumeTable(startLn) {
      // i 指向表头行；返回行数组并把 i 推进到表体最后一行
      var header = splitRow(lines[i]);
      var seen = {};
      for (var c = 0; c < header.length; c++) {
        if (header[c] === '' || Object.prototype.hasOwnProperty.call(seen, header[c]))
          throw MdpError('MDP-E005', startLn, 'empty or duplicate header cell');
        seen[header[c]] = true;
      }
      var rows = [];
      var scalarCol = header.length === 1; /* 单列表格 -> 标量数组（SPEC §4.3） */
      i += 2;
      while (i < lines.length && isPipeLine(lines[i])) {
        var cells = splitRow(lines[i]);
        if (cells.length !== header.length)
          throw MdpError('MDP-E004', i + 1, 'row has ' + cells.length + ' cells, header has ' + header.length);
        if (scalarCol) {
          rows.push(typeValue(cells[0]));
        } else {
          var row = {};
          for (var k = 0; k < header.length; k++) {
            // 空单元格 = 键缺失（§4.3）；字面 `null` 须显式书写
            if (cells[k] === '') continue;
            row[header[k]] = typeValue(cells[k]);
          }
          rows.push(row);
        }
        i++;
      }
      i--;
      return rows;
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], ln = i + 1, m;

      /* 1. 围栏代码块整体跳过 */
      if (fence) { if (isFenceClose(line, fence)) fence = null; continue; }
      if ((m = matchFenceOpen(line))) { fence = m; continue; }

      /* 结构行缩进含 tab -> MDP-E009（§4.5） */
      if (indentHasTab(line)) {
        var t = line.replace(/^[ \t]+/, '');
        if (t.startsWith('- ') || t.charAt(0) === '|')
          throw MdpError('MDP-E009', ln, 'tab in indentation');
        continue;
      }

      /* 2. ATX 标题（仅 # / ## 入结构） */
      if ((m = matchHeading(line))) {
        var level = m[0], title = m[1];
        if (level > 2) continue;              // ###+ 为注释，不打断结构
        if (title === '') throw MdpError('MDP-E007', ln, 'empty heading title');
        flushContext(ln);
        if (level === 1) {
          if (Object.prototype.hasOwnProperty.call(root.obj, title) ||
              root.children.some(function (c) { return c.name === title; }))
            throw MdpError('MDP-E003', ln, 'duplicate key: ' + title);
          root.children.push({ name: title, sec: newSection(), children: undefined });
          root.children[root.children.length - 1].sec.children = [];
          ctx = [root.children.length - 1];
        } else {
          if (ctx === null) throw MdpError('MDP-E001', ln, 'orphan h2: ' + title);
          var h1 = root.children[ctx[0]].sec;
          if (h1.kind === 'list' || h1.kind === 'elements') throw MdpError('MDP-E002', ln, 'h2 inside list section');
          if (h1.kind === 'fresh') h1.kind = 'object';
          if (Object.prototype.hasOwnProperty.call(h1.obj, title) ||
              h1.children.some(function (c) { return c.name === title; }))
            throw MdpError('MDP-E003', ln, 'duplicate key: ' + title);
          h1.children.push({ name: title, sec: newSection() });
          ctx = [ctx[0], h1.children.length - 1];
        }
        continue;
      }

      /* 3. 键值字段与嵌套容器（§4.2） */
      var rest = matchKvItem(line);
      if (rest !== null) {
        var kv = parseKvRest(rest);
        if (kv) {
          var l = indentLevel(line);
          if (kv.key === '') {
            // 元素标记 `- :`（§4.6）
            if (pending) {
              if (l === pending.level + 1) {
                var top0 = stack[stack.length - 1];
                if (top0.kind !== 'fresh' && top0.kind !== 'object')
                  throw MdpError('MDP-E002', ln, 'element marker inside list body');
                if (Object.prototype.hasOwnProperty.call(top0.obj, pending.key))
                  throw MdpError('MDP-E003', ln, 'duplicate key: ' + pending.key);
                var ef = newFrame(l, pending.key);
                ef.kind = 'elements';
                ef.arr = [];
                stack.push(ef);
              } else {
                insertKv(stack[stack.length - 1], pending.key, null, ln);
              }
              pending = null;
            }
            while (stack[stack.length - 1].itemLevel > l) foldPop(ln);
            if (stack[stack.length - 1].itemLevel < l)
              throw MdpError('MDP-E009', ln, 'indent jump without container');
            if (stack.length === 1) {
              if (ctx === null) throw MdpError('MDP-E006', ln, 'element marker at root level');
              if (l >= 2) throw MdpError('MDP-E006', ln, 'element marker has no container at this level');
            }
            var topF = stack[stack.length - 1];
            if (topF.kind === 'fresh') { topF.kind = 'elements'; topF.arr = []; }
            if (topF.kind !== 'elements')
              throw MdpError('MDP-E002', ln, 'element marker mixed with kv/table');
            if (kv.bare) {
              stack.push(newFrame(l + 1, '')); // 对象元素：匿名帧
            } else {
              topF.arr.push(kv.value); // 内联标量元素
            }
            continue;
          }
          // 结算未决容器
          if (pending) {
            if (l === pending.level + 1) {
              stack.push(newFrame(l, pending.key));
              stack[stack.length - 1].kind = 'object';
            } else {
              insertKv(stack[stack.length - 1], pending.key, null, ln);
            }
            pending = null;
          }
          // 弹栈到本层级
          while (stack[stack.length - 1].itemLevel > l) foldPop(ln);
          if (stack[stack.length - 1].itemLevel < l)
            throw MdpError('MDP-E009', ln, 'indent jump without container');
          if (kv.bare) {
            pending = { level: l, key: kv.key };
          } else {
            insertKv(stack[stack.length - 1], kv.key, kv.value, ln);
          }
        }
        continue;
      }

      /* 4. 表格（§4.3，需表头 + 分隔行；否则整行按注释处理） */
      if (isPipeLine(line) && i + 1 < lines.length && isSeparatorLine(lines[i + 1])) {
        var tl = indentLevel(line), claimed = false;
        if (pending) {
          if (tl === pending.level + 1) {
            claimed = true;
            var top = stack[stack.length - 1];
            if (top.kind === 'list' || top.kind === 'elements') throw MdpError('MDP-E002', ln, 'table inside list body');
            if (Object.prototype.hasOwnProperty.call(top.obj, pending.key))
              throw MdpError('MDP-E003', ln, 'duplicate key: ' + pending.key);
            var crows = consumeTable(ln);
            var cf = newFrame(tl, pending.key);
            cf.kind = 'list';
            cf.arr = crows;
            stack.push(cf);
            pending = null;
          } else {
            insertKv(stack[stack.length - 1], pending.key, null, ln);
            pending = null;
          }
        }
        if (!claimed && stack.length > 1 && stack[stack.length - 1].itemLevel === tl) {
          // 元素 / 容器帧内的表格（如数组套数组：元素内容是一张表）
          var topE = stack[stack.length - 1];
          if (topE.kind !== 'fresh')
            throw MdpError('MDP-E002', ln, 'table mixed with kv/elements');
          claimed = true;
          topE.kind = 'list';
          topE.arr = consumeTable(ln);
        }
        if (!claimed) {
          if (ctx === null) throw MdpError('MDP-E006', ln, 'table outside any section');
          if (tl >= 2) throw MdpError('MDP-E006', ln, 'table has no container at this level');
          var srows = consumeTable(ln);
          while (stack.length > 1) foldPop(ln);
          var base = stack[0];
          if (base.kind !== 'fresh')
            throw MdpError('MDP-E002', ln, 'table mixed with kv/subsection/table');
          base.kind = 'list';
          base.arr = srows;
        }
        continue;
      }

      /* 5. 其余一切 -> 注释 */
    }

    flushContext(lines.length);
    return finalize(root);
  }

  /* ================= MDS/0.1 校验器（SCHEMA.md） ================= */

  function jtype(v) {
    if (v === null) return 'null';
    if (Array.isArray(v)) return 'list';
    switch (typeof v) {
      case 'number': return Number.isInteger(v) ? 'int' : 'float';
      case 'string': return 'string';
      case 'boolean': return 'bool';
      default: return 'object';
    }
  }

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var DATETIME_RE = /^\d{4}-\d{2}-\d{2}[T ][0-2]\d:[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-][0-2]\d:?[0-5]\d)?$/;

  function validDate(s) {
    if (!DATE_RE.test(s)) return false;
    var d = new Date(s + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }

  function typeOk(v, t) {
    switch (t) {
      case 'string': return typeof v === 'string';
      case 'int': return typeof v === 'number' && Number.isInteger(v);
      case 'float': case 'number': return typeof v === 'number';
      case 'bool': return typeof v === 'boolean';
      case 'null': return v === null;
      case 'date': return typeof v === 'string' && validDate(v);
      case 'datetime': return typeof v === 'string' && DATETIME_RE.test(v) && !isNaN(Date.parse(v));
      default: return true;                     // 未知类型：前向兼容，放行
    }
  }

  /**
   * 以 MDS 模式文档校验 MDP 数据文档。
   * 两个参数均接受 MDP 源码字符串或已解析的对象。
   * 返回 { ok: boolean, errors: [{path, rule, expected, actual}] }
   */
  function validate(dataSrc, schemaSrc) {
    var data = typeof dataSrc === 'string' ? parse(dataSrc) : dataSrc;
    var schema = typeof schemaSrc === 'string' ? parse(schemaSrc) : schemaSrc;
    var errors = [];

    var preambleRules = Array.isArray(schema.Preamble) ? schema.Preamble : null;
    var sectionsRows = Array.isArray(schema.Sections) ? schema.Sections : null;
    var fieldDefs = {};
    Object.keys(schema).forEach(function (k) {
      if (k !== 'Preamble' && k !== 'Sections' && Array.isArray(schema[k]))
        fieldDefs[k] = schema[k];
    });

    var decls = {};
    (sectionsRows || []).forEach(function (r) {
      if (r && r.name != null && r.name !== '') decls[String(r.name)] = r;
    });

    function declFor(path, hasDef) {
      var d = decls[path] || {};
      return {
        kind: d.kind === 'object' || d.kind === 'list' ? d.kind : 'any',
        required: d.required === true || (!sectionsRows && hasDef),  // §5 缺省行为
        additional: d.additional !== false,
        min_rows: typeof d.min_rows === 'number' ? d.min_rows : null,
        max_rows: typeof d.max_rows === 'number' ? d.max_rows : null
      };
    }

    function getPath(obj, path) {
      var cur = obj, parts = path.split('.');
      for (var i = 0; i < parts.length; i++) {
        if (cur === null || typeof cur !== 'object' || Array.isArray(cur)) return undefined;
        cur = cur[parts[i]];
        if (cur === undefined) return undefined;
      }
      return cur;
    }

    function checkFields(obj, rules, path, additional) {
      var declared = {};
      rules.forEach(function (r) {
        if (!r || r.name == null || r.name === '') return;
        var name = String(r.name), p = path + '.' + name;
        declared[name] = true;
        var v = obj[name];
        if (v === undefined) {
          if (r.required === true)
            errors.push({ path: p, rule: 'required', expected: '字段存在', actual: '缺失' });
          return;
        }
        var t = r.type == null || r.type === '' ? 'any' : String(r.type);
        if (t !== 'any' && !typeOk(v, t)) {
          errors.push({ path: p, rule: 'type', expected: t, actual: jtype(v) });
          return;                                   // 类型不符则跳过后续约束
        }
        if (typeof r.enum === 'string' && r.enum !== '') {
          var allowed = r.enum.split(',').map(function (s) { return s.trim(); });
          if (allowed.indexOf(String(v)) < 0)
            errors.push({ path: p, rule: 'enum', expected: allowed.join(' | '), actual: String(v) });
        }
        if (typeof v === 'number') {
          if (typeof r.min === 'number' && v < r.min)
            errors.push({ path: p, rule: 'min', expected: '>= ' + r.min, actual: v });
          if (typeof r.max === 'number' && v > r.max)
            errors.push({ path: p, rule: 'max', expected: '<= ' + r.max, actual: v });
        }
        if (typeof v === 'string') {
          var len = Array.from(v).length;
          if (typeof r.min_len === 'number' && len < r.min_len)
            errors.push({ path: p, rule: 'min_len', expected: '>= ' + r.min_len, actual: len });
          if (typeof r.max_len === 'number' && len > r.max_len)
            errors.push({ path: p, rule: 'max_len', expected: '<= ' + r.max_len, actual: len });
          if (typeof r.pattern === 'string' && r.pattern !== '') {
            try {
              if (!new RegExp(r.pattern).test(v))
                errors.push({ path: p, rule: 'pattern', expected: '/' + r.pattern + '/', actual: v });
            } catch (e) {
              errors.push({ path: p, rule: 'pattern', expected: '合法正则', actual: r.pattern });
            }
          }
        }
      });
      if (!additional) {
        Object.keys(obj).forEach(function (k) {
          var v = obj[k];
          if (declared[k]) return;
          if (v !== null && typeof v === 'object') return;   // 段落不受 additional 约束
          errors.push({ path: path + '.' + k, rule: 'additional', expected: '未声明字段禁止', actual: '存在' });
        });
      }
    }

    /* §6 根级字段（未声明的根级标量始终放行） */
    if (preambleRules) checkFields(data, preambleRules, 'preamble', true);

    /* §7 段落校验：字段定义段与声明段的并集，按文档顺序 */
    var paths = {};
    Object.keys(fieldDefs).forEach(function (p) { paths[p] = true; });
    Object.keys(decls).forEach(function (p) { paths[p] = true; });

    Object.keys(paths).forEach(function (path) {
      var seg = getPath(data, path);
      var decl = declFor(path, !!fieldDefs[path]);
      if (seg === undefined) {
        if (decl.required)
          errors.push({ path: path, rule: 'required', expected: '段落存在', actual: '缺失' });
        return;
      }
      var isList = Array.isArray(seg), kind = isList ? 'list' : 'object';
      if (decl.kind !== 'any' && decl.kind !== kind)
        errors.push({ path: path, rule: 'kind', expected: decl.kind, actual: kind });
      if (isList) {
        if (decl.min_rows !== null && seg.length < decl.min_rows)
          errors.push({ path: path, rule: 'min_rows', expected: '>= ' + decl.min_rows, actual: seg.length });
        if (decl.max_rows !== null && seg.length > decl.max_rows)
          errors.push({ path: path, rule: 'max_rows', expected: '<= ' + decl.max_rows, actual: seg.length });
        if (fieldDefs[path])
          seg.forEach(function (row, i) {
            if (row !== null && typeof row === 'object' && !Array.isArray(row))
              checkFields(row, fieldDefs[path], path + '[' + i + ']', decl.additional);
          });
      } else if (fieldDefs[path]) {
        checkFields(seg, fieldDefs[path], path, decl.additional);
      }
    });

    return { ok: errors.length === 0, errors: errors };
  }

  /* ---------- 编码（JSON -> MDP，SPEC §8 / 附录 B） ---------- */

  function EncodeError(kind, path) {
    var err = new Error(
      kind === 'RootNotObject' ? 'root value must be an object'
      : kind === 'MixedArray' ? 'array mixes objects and scalars at: ' + path
      : 'nested value inside table row at: ' + path);
    err.name = 'EncodeError';
    err.kind = kind;
    if (path) err.path = path;
    return err;
  }

  function isScalar(v) {
    return v === null || typeof v !== 'object';
  }

  /* 字符串 -> 键值/单元格可用的字面量（必要时加引号并转义） */
  function quoteString(s) {
    var needsQuote = s === '' || NUMBER_RE.test(s)
      || s === 'true' || s === 'false' || s === 'null'
      || s !== s.trim()
      || (s.length >= 2 && s.charAt(0) === '"' && s.charAt(s.length - 1) === '"')
      || /[\n\r]/.test(s);
    if (!needsQuote) return s;
    return '"' + s.replace(/["\\\n\t\r]/g, function (c) {
      return c === '"' ? '\\"' : c === '\\' ? '\\\\'
        : c === '\n' ? '\\n' : c === '\t' ? '\\t' : '\\r';
    }) + '"';
  }

  function scalarText(v) {
    if (v === null) return 'null';
    if (typeof v === 'boolean') return String(v);
    if (typeof v === 'number') return String(v);
    return quoteString(v);
  }

  function cellText(v, path) {
    if (v === null) return 'null'; // 空单元格 = 键缺失；null 须显式书写（§4.3）
    if (isScalar(v)) return scalarText(v).replace(/\|/g, '\\|');
    throw EncodeError('NestedInTable', path);
  }

  function pushBlockSep(out) {
    if (out.parts.length) out.parts.push('');
  }

  /* 输出对象体（标量字段在前，嵌套子项在后，保持相对顺序） */
  function encodeObjectBody(out, obj, ilvl, path) {
    var ind = '  '.repeat(ilvl);
    Object.keys(obj).forEach(function (k) {
      if (isScalar(obj[k])) out.parts.push(ind + '- ' + k + ': ' + scalarText(obj[k]));
    });
    Object.keys(obj).forEach(function (k) {
      if (!isScalar(obj[k])) encodeNested(out, ilvl, k, obj[k], path + '.' + k);
    });
  }

  /* 输出一个数组：空数组→零行单列表格（段落级）；标量→单列表格；扁平对象→多列表格；
   * 其余（深层/异构/单元素对象数组）→ 元素标记序列（§4.6）。整体缩进 ilvl 层 */
  function encodeArray(out, rows, ilvl, path) {
    var ind = '  '.repeat(ilvl);
    if (rows.length === 0) {
      // 零行表格 -> 解析为空数组，保真往返
      out.parts.push(ind + '| value |', ind + '| --- |');
      return;
    }
    if (rows.every(isScalar)) {
      // 标量数组 -> 单列表格（SPEC §4.3；无损往返）
      out.parts.push(ind + '| value |', ind + '| --- |');
      rows.forEach(function (v) { out.parts.push(ind + '| ' + cellText(v, path) + ' |'); });
      return;
    }
    var allFlatObjects = rows.every(function (r) {
      return r !== null && typeof r === 'object' && !Array.isArray(r)
        && Object.keys(r).every(function (k) { return isScalar(r[k]); });
    });
    // 列 = 各行键的并集；单键对象数组不能走表格（单列 = 标量数组语义），落入元素标记
    var cols = [];
    if (allFlatObjects) {
      rows.forEach(function (row) {
        Object.keys(row).forEach(function (k) {
          if (cols.indexOf(k) === -1) cols.push(k);
        });
      });
    }
    if (cols.length > 1) {
      out.parts.push(ind + '| ' + cols.map(function (c) { return c.replace(/\|/g, '\\|'); }).join(' | ') + ' |');
      out.parts.push(ind + '|' + cols.map(function () { return ' --- '; }).join('|') + '|');
      rows.forEach(function (row) {
        out.parts.push(ind + '| ' + cols.map(function (c) {
          return Object.prototype.hasOwnProperty.call(row, c) ? cellText(row[c], path + '.' + c) : '';
        }).join(' | ') + ' |');
      });
      return;
    }
    // 元素标记序列：标量元素内联；对象元素缩进；数组元素递归
    rows.forEach(function (v) {
      if (v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0) {
        out.parts.push(ind + '- :');
        encodeObjectBody(out, v, ilvl + 1, path);
      } else if (Array.isArray(v) && v.length > 0) {
        out.parts.push(ind + '- :');
        encodeArray(out, v, ilvl + 1, path);
      } else if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        out.parts.push(ind + '- : {}'); // 空对象字面量（§5.1）
      } else if (Array.isArray(v)) {
        out.parts.push(ind + '- : []'); // 空数组字面量（§5.1）
      } else {
        out.parts.push(ind + '- : ' + scalarText(v));
      }
    });
  }

  /* 嵌套容器：`- key:` + 更深一级内容（ilvl 从 1 起） */
  function encodeNested(out, ilvl, key, value, path) {
    var ind = '  '.repeat(ilvl);
    if (Array.isArray(value)) {
      if (value.length === 0) {
        out.parts.push(ind + '- ' + key + ': []'); // 空数组字面量（§5.1）
        return;
      }
      out.parts.push(ind + '- ' + key + ':');
      encodeArray(out, value, ilvl + 1, path);
      return;
    }
    if (Object.keys(value).length === 0) {
      out.parts.push(ind + '- ' + key + ': {}'); // 空对象字面量（§5.1）
      return;
    }
    out.parts.push(ind + '- ' + key + ':');
    encodeObjectBody(out, value, ilvl + 1, path);
  }

  function encodeSection(out, level, name, value, path) {
    pushBlockSep(out);
    out.parts.push('#'.repeat(level) + ' ' + name, '');
    if (Array.isArray(value)) {
      encodeArray(out, value, 0, path);
      return;
    }
    var obj = value;
    Object.keys(obj).forEach(function (k) {
      if (isScalar(obj[k])) out.parts.push('- ' + k + ': ' + scalarText(obj[k]));
    });
    Object.keys(obj).forEach(function (k) {
      if (isScalar(obj[k])) return;
      if (level < 2) {
        encodeSection(out, level + 1, k, obj[k], path + '.' + k);
      } else {
        encodeNested(out, 0, k, obj[k], path + '.' + k);
      }
    });
  }

  /* JSON 值 -> MDP 规范序列化形式（SPEC §8）。映射规则见 SPEC 附录 B。 */
  function encode(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value))
      throw EncodeError('RootNotObject');
    var out = { parts: [] };
    Object.keys(value).forEach(function (k) {
      if (isScalar(value[k])) out.parts.push('- ' + k + ': ' + scalarText(value[k]));
    });
    Object.keys(value).forEach(function (k) {
      if (!isScalar(value[k])) encodeSection(out, 1, k, value[k], k);
    });
    return out.parts.join('\n') + '\n';
  }

  return { parse: parse, encode: encode, validate: validate, version: '0.0.1' };
});

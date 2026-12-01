/* ESM wrapper — the UMD kernel (src/mdp.cjs) is the single source of truth. */
import MDP from './src/mdp.cjs';

export const parse = MDP.parse;
export const encode = MDP.encode;
export const validate = MDP.validate;
export const version = MDP.version;

export default MDP;

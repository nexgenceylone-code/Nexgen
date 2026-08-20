const stub = {};
export default stub;
export const existsSync = () => false;
export const readFileSync = () => "";
export const writeFileSync = () => {};
export const readdirSync = () => [];
export const statSync = () => ({ isDirectory: () => false });
export const join = (...args: string[]) => args.join('/');
export const resolve = (...args: string[]) => args.join('/');

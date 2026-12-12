export let handler = async () => ({});
export const setHandler = (h) => { handler = h; };
export const apiRequest = (...a) => handler(...a);

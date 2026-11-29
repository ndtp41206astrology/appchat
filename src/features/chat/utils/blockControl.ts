export const BLOCK_CMD = "__appchat_ctrl:block__";
export const UNBLOCK_CMD = "__appchat_ctrl:unblock__";

export const isControlMessage = (mes: string) =>
  mes === BLOCK_CMD || mes === UNBLOCK_CMD;

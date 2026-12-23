export const isNursingNoteWrite = (path: string) => /^\/episodes\/\d+\/nursing-notes$|^\/nursing-notes\/\d+$/.test(path);

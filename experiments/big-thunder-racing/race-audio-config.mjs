// No soundtrack is embedded. Set only to a local path for a user-provided,
// authorized audio file when it has been supplied and explicitly approved.
// Never fetch the PS1 soundtrack or rip an external video.
export const raceMusicSource=globalThis.__thunderAuthorizedAudio??null;

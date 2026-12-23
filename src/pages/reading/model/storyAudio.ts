// Recorded readings of the stories: /story-audio/<story id>.ogg. A file put there gives its
// story the Play Pro button. They are made with tts-comparison/record.py, see its README.
const files = import.meta.glob<string>('/story-audio/*.ogg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const storyAudio = (id: string): string | undefined =>
  files[`/story-audio/${id}.ogg`];

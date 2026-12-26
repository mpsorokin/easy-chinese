import { storyFolder, type ReadingStory } from '@/entities/story/index.ts';
import { folderTitles } from '@/pages/reading/model/folderTitles.ts';

// The top of a story's page: its folder, titles and picture.
export default function StoryIntro({
  story,
  cover,
}: {
  story: ReadingStory;
  cover: string;
}) {
  return (
    <header className="story-intro">
      <div>
        <p className="story-intro-label">
          {folderTitles[storyFolder(story)]}
          <span lang="zh-Latn-pinyin">{story.titlePinyin}</span>
        </p>
        <h1 lang="zh-Hans">{story.titleZh}</h1>
        <p className="story-intro-title">{story.titleEn}</p>
      </div>
      <img src={cover} alt="" decoding="async" />
    </header>
  );
}

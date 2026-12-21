/// <reference types="node" />
import { describe, expect, it } from '@jest/globals';
import fs from 'fs';
import path from 'path';

import { COURSE } from '../course';
import { requiredClips } from '../clips';

const MANIFEST = path.join(__dirname, '../../../assets/audio/clips.json');

describe('audio clips', () => {
  const clips = requiredClips();

  it('assets/audio/clips.json is up to date (UPDATE_CLIPS=1 npx jest clips to refresh)', () => {
    if (process.env.UPDATE_CLIPS === '1') {
      fs.writeFileSync(MANIFEST, JSON.stringify(clips, null, 2) + '\n');
    }
    expect(JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))).toEqual(clips);
  });

  it('every clip referenced by the course exists', () => {
    const refs = COURSE.flatMap((u) =>
      u.lessons.flatMap((l) => [
        ...('slides' in l.spec ? l.spec.slides.map((s) => s.audio) : []),
        ...(l.spec.kind === 'words' ? l.spec.words.map((w) => w.audio) : []),
      ]),
    ).filter((a): a is string => !!a && !a.includes('://'));
    for (const ref of refs) expect(clips[ref]).toBeDefined();
  });

  it('uses file-name-safe ids', () => {
    for (const id of Object.keys(clips)) expect(id).toMatch(/^[a-z0-9-]+$/);
  });
});

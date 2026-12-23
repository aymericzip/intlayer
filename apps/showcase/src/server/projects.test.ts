import { describe, expect, it } from 'bun:test';
import { ObjectId } from 'mongodb';
import { parseProjectId, toShowcaseProject } from './projects';
import type { ProjectDocument } from './types';

const projectId = new ObjectId('65a1b2c3d4e5f6a7b8c9d0e1');

const project: ProjectDocument = {
  _id: projectId,
  title: 'Site',
  description: 'A localized site',
  imageUrl: '/api/screenshots/65a1b2c3d4e5f6a7b8c9d0e1?v=1',
  websiteUrl: 'https://example.com',
  githubUrl: null,
  tags: ['saas'],
  upvoters: ['user-1', 'user-2'],
  downvoters: ['user-3'],
  isOpenSource: false,
  createdAt: new Date('2026-12-01T00:00:00.000Z'),
  libsUsed: ['intlayer'],
  packageDetails: { intlayer: '9.0.0' },
  owner: 'user-1',
  status: 'active',
};

describe('parseProjectId', () => {
  it('parses a 24-character hexadecimal id', () => {
    expect(parseProjectId('65a1b2c3d4e5f6a7b8c9d0e1')?.equals(projectId)).toBe(
      true
    );
  });

  it('rejects anything else', () => {
    expect(parseProjectId('')).toBeNull();
    expect(parseProjectId('not-an-id')).toBeNull();
    expect(parseProjectId('65a1b2c3d4e5f6a7b8c9d0e1z')).toBeNull();
  });
});

describe('toShowcaseProject', () => {
  it('counts votes and marks the owner', () => {
    expect(toShowcaseProject(project, 'user-1')).toMatchObject({
      id: '65a1b2c3d4e5f6a7b8c9d0e1',
      upvotes: 2,
      downvotes: 1,
      isUpVoted: true,
      isDownVoted: false,
      isOwner: true,
      githubUrl: undefined,
      createdAt: '2026-12-01T00:00:00.000Z',
    });
  });

  it('computes no vote or ownership when signed out', () => {
    expect(toShowcaseProject(project)).toMatchObject({
      isUpVoted: false,
      isDownVoted: false,
      isOwner: false,
    });
  });

  it('does not expose the voter lists', () => {
    const showcaseProject = toShowcaseProject(project, 'user-3');

    expect(showcaseProject).not.toHaveProperty('upvoters');
    expect(showcaseProject).not.toHaveProperty('downvoters');
    expect(showcaseProject.isDownVoted).toBe(true);
  });
});

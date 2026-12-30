import type { Blog, Category, Tag, User, BlogBlog } from '.';
import type { EntryStatus } from './enums';

export type Entry = {
  id: number;
  code: string;
  sort: number;
  csort: number;
  usort: number;
  status: EntryStatus;
  title: string;
  path: string;
  isNew: boolean;
  createdAt: Date;
  updatedAt?: Date;
  postedAt?: Date;
  startAt?: Date;
  endAt?: Date;
  summary?: string;
  tags?: Tag[];
  category?: Category;
  blog?: Blog;
  user?: User;
  body?: string;
};

// 構造化データ(JSON-LD)の author に使う、記事の著者
export type EntryAuthor = {
  name: string;
  url?: string;
};

export type BlogEntry = Entry & {
  blog?: BlogBlog;
  author?: EntryAuthor;
};

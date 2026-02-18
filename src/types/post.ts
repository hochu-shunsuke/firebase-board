export interface Post {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  authorId?: string;
  authorName?: string;
  authorPhotoURL?: string;
  imageUrl?: string;
  likeCount?: number;
}

export interface Blog {
  id: number;
  user_id: number;
  title: string;
  description: string;
  image: string | null;
  publish_date: string;
  author_name: string;
  created_at: string;
  updated_at: string;
}
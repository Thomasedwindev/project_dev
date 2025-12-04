export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'PAUSED' | 'DONE';
export type DocType = 'SPEC' | 'ROADMAP' | 'NOTE' | 'RETRO' | 'OTHER';
export type DocStatus = 'IDEA' | 'IN_PROGRESS' | 'DONE';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          name: string;
          code: string;
          owner_id: string;
          description: string;
          status: ProjectStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          owner_id: string;
          description?: string;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          owner_id?: string;
          description?: string;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      docs: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          content: string;
          type: DocType;
          status: DocStatus;
          tags: string[];
          created_by_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          content?: string;
          type?: DocType;
          status?: DocStatus;
          tags?: string[];
          created_by_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          content?: string;
          type?: DocType;
          status?: DocStatus;
          tags?: string[];
          created_by_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}

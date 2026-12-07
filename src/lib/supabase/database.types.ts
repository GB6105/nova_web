export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_audit_logs: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          detail: Json | null
          id: number
          target: string | null
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          detail?: Json | null
          id?: never
          target?: string | null
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          detail?: Json | null
          id?: never
          target?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_delete_guard: {
        Row: {
          id: boolean
          revision: number
        }
        Insert: {
          id?: boolean
          revision?: number
        }
        Update: {
          id?: boolean
          revision?: number
        }
        Relationships: []
      }
      admins: {
        Row: {
          granted_at: string
          granted_by: string | null
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admins_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admins_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      author_profile: {
        Row: {
          bio: string
          id: boolean
          pen_name: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          bio?: string
          id?: boolean
          pen_name: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bio?: string
          id?: boolean
          pen_name?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "author_profile_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "author_profile_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      banned_words: {
        Row: {
          word: string
        }
        Insert: {
          word: string
        }
        Update: {
          word?: string
        }
        Relationships: []
      }
      comment_likes: {
        Row: {
          comment_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "admin_comment_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comment_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comment_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author_id: string | null
          author_nickname_snapshot: string | null
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          episode_id: string
          hidden_at: string | null
          id: string
          is_admin_reply: boolean
          like_count: number
          parent_id: string | null
        }
        Insert: {
          author_id?: string | null
          author_nickname_snapshot?: string | null
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          episode_id: string
          hidden_at?: string | null
          id?: string
          is_admin_reply?: boolean
          like_count?: number
          parent_id?: string | null
        }
        Update: {
          author_id?: string | null
          author_nickname_snapshot?: string | null
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          episode_id?: string
          hidden_at?: string | null
          id?: string
          is_admin_reply?: boolean
          like_count?: number
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "admin_comment_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comment_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      consents: {
        Row: {
          agreed: boolean
          created_at: string
          doc_version: string | null
          id: number
          kind: string
          source: string
          user_id: string
        }
        Insert: {
          agreed: boolean
          created_at?: string
          doc_version?: string | null
          id?: never
          kind: string
          source: string
          user_id: string
        }
        Update: {
          agreed?: boolean
          created_at?: string
          doc_version?: string | null
          id?: never
          kind?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_bodies: {
        Row: {
          body: string
          episode_id: string
        }
        Insert: {
          body: string
          episode_id: string
        }
        Update: {
          body?: string
          episode_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_bodies_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: true
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_notifications: {
        Row: {
          episode_id: string
          provider_message_id: string | null
          sent_at: string
          user_id: string
        }
        Insert: {
          episode_id: string
          provider_message_id?: string | null
          sent_at?: string
          user_id: string
        }
        Update: {
          episode_id?: string
          provider_message_id?: string | null
          sent_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_notifications_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episode_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episode_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      episodes: {
        Row: {
          created_at: string
          id: string
          is_adult: boolean
          is_prologue: boolean
          number: number
          publish_at: string | null
          title: string
          updated_at: string
          work_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_adult?: boolean
          is_prologue?: boolean
          number: number
          publish_at?: string | null
          title: string
          updated_at?: string
          work_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_adult?: boolean
          is_prologue?: boolean
          number?: number
          publish_at?: string | null
          title?: string
          updated_at?: string
          work_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "admin_work_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "work_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      feedbacks: {
        Row: {
          body: string
          created_at: string
          episode_id: string
          id: number
          read_at: string | null
          read_by: string | null
          user_id: string | null
        }
        Insert: {
          body: string
          created_at?: string
          episode_id: string
          id?: never
          read_at?: string | null
          read_by?: string | null
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          episode_id?: string
          id?: never
          read_at?: string | null
          read_by?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedbacks_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_read_by_fkey"
            columns: ["read_by"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_read_by_fkey"
            columns: ["read_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nickname_words: {
        Row: {
          kind: string
          word: string
        }
        Insert: {
          kind: string
          word: string
        }
        Update: {
          kind?: string
          word?: string
        }
        Relationships: []
      }
      notification_emails: {
        Row: {
          email: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
          verify_token_hash: string | null
        }
        Insert: {
          email: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verify_token_hash?: string | null
        }
        Update: {
          email?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verify_token_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_emails_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_emails_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age_14_confirmed_at: string
          created_at: string
          id: string
          nickname: string
          nickname_changed_at: string | null
        }
        Insert: {
          age_14_confirmed_at: string
          created_at?: string
          id: string
          nickname: string
          nickname_changed_at?: string | null
        }
        Update: {
          age_14_confirmed_at?: string
          created_at?: string
          id?: string
          nickname?: string
          nickname_changed_at?: string | null
        }
        Relationships: []
      }
      ratings: {
        Row: {
          created_at: string
          episode_id: string
          id: number
          score: number
          user_id: string | null
        }
        Insert: {
          created_at?: string
          episode_id: string
          id?: never
          score: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          episode_id?: string
          id?: never
          score?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ratings_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reading_progress: {
        Row: {
          episode_id: string
          progress: number
          updated_at: string
          user_id: string
        }
        Insert: {
          episode_id: string
          progress: number
          updated_at?: string
          user_id: string
        }
        Update: {
          episode_id?: string
          progress?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reading_progress_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reading_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reading_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: number
          reason: string
          reporter_id: string | null
          resolved_at: string | null
          resolved_by: string | null
          target_id: string
          target_type: string
        }
        Insert: {
          created_at?: string
          id?: never
          reason: string
          reporter_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          id?: never
          reason?: string
          reporter_id?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reserved_nicknames: {
        Row: {
          nickname: string
          reserved_at: string
        }
        Insert: {
          nickname: string
          reserved_at?: string
        }
        Update: {
          nickname?: string
          reserved_at?: string
        }
        Relationships: []
      }
      works: {
        Row: {
          cover_path: string | null
          created_at: string
          genres: string[]
          id: string
          logline: string | null
          slug: string
          status: string
          synopsis: string | null
          title: string
          updated_at: string
        }
        Insert: {
          cover_path?: string | null
          created_at?: string
          genres?: string[]
          id?: string
          logline?: string | null
          slug: string
          status?: string
          synopsis?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          cover_path?: string | null
          created_at?: string
          genres?: string[]
          id?: string
          logline?: string | null
          slug?: string
          status?: string
          synopsis?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      admin_account_overview: {
        Row: {
          granted_at: string | null
          granted_by_nickname: string | null
          nickname: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_comment_overview: {
        Row: {
          body: string | null
          created_at: string | null
          deleted_at: string | null
          episode_id: string | null
          episode_number: number | null
          episode_title: string | null
          hidden_at: string | null
          id: string | null
          is_admin_reply: boolean | null
          nickname: string | null
          open_report_count: number | null
          parent_id: string | null
          report_count: number | null
          state: string | null
          work_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "admin_comment_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comment_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "admin_work_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "work_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_feedback_overview: {
        Row: {
          body: string | null
          created_at: string | null
          episode_id: string | null
          episode_number: number | null
          episode_title: string | null
          id: number | null
          nickname: string | null
          read_at: string | null
          work_id: string | null
          work_title: string | null
        }
        Relationships: [
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "admin_work_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "work_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedbacks_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_member_overview: {
        Row: {
          comment_count: number | null
          created_at: string | null
          id: string | null
          marketing_email: boolean | null
          nickname: string | null
        }
        Relationships: []
      }
      admin_work_overview: {
        Row: {
          cover_path: string | null
          episode_count: number | null
          id: string | null
          last_published_at: string | null
          published_count: number | null
          slug: string | null
          status: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          cover_path?: string | null
          episode_count?: never
          id?: string | null
          last_published_at?: never
          published_count?: never
          slug?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          cover_path?: string | null
          episode_count?: never
          id?: string | null
          last_published_at?: never
          published_count?: never
          slug?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      comment_feed: {
        Row: {
          body: string | null
          created_at: string | null
          edited_at: string | null
          episode_id: string | null
          id: string | null
          is_admin_reply: boolean | null
          is_best: boolean | null
          is_mine: boolean | null
          like_count: number | null
          liked_by_me: boolean | null
          nickname: string | null
          parent_id: string | null
          reply_count: number | null
          state: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "admin_comment_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comment_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
        ]
      }
      episode_rating_stats: {
        Row: {
          episode_id: string | null
          rating_avg: number | null
          rating_count: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ratings_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_consent_current: {
        Row: {
          agreed: boolean | null
          decided_at: string | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "admin_member_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      my_work_progress: {
        Row: {
          episode_id: string | null
          episode_number: number | null
          is_prologue: boolean | null
          progress: number | null
          updated_at: string | null
          work_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "admin_work_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "work_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reading_progress_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      work_catalog: {
        Row: {
          cover_path: string | null
          created_at: string | null
          genres: string[] | null
          id: string | null
          last_published_at: string | null
          logline: string | null
          published_count: number | null
          slug: string | null
          start_episode_is_prologue: boolean | null
          start_episode_number: number | null
          status: string | null
          title: string | null
        }
        Relationships: []
      }
      work_rating_stats: {
        Row: {
          rating_avg: number | null
          rating_count: number | null
          work_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "admin_work_overview"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "work_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episodes_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_add_admin: { Args: { p_nickname: string }; Returns: string }
      admin_remove_admin: { Args: { p_user: string }; Returns: undefined }
      admin_save_episode: {
        Args: {
          p_body: string
          p_episode: string
          p_is_prologue: boolean
          p_number?: number
          p_publish_at: string
          p_title: string
          p_work: string
        }
        Returns: string
      }
      admin_set_comment_hidden: {
        Args: { p_comment: string; p_hidden: boolean; p_reason: string }
        Returns: undefined
      }
      admin_set_feedback_read: {
        Args: { p_feedback: number; p_read: boolean }
        Returns: undefined
      }
      author_text_clean: { Args: { p: string }; Returns: string }
      change_nickname: { Args: { p_new: string }; Returns: undefined }
      complete_onboarding: {
        Args: {
          p_age_14: boolean
          p_marketing_email: boolean
          p_nickname: string
          p_privacy_version: string
          p_terms_version: string
        }
        Returns: string
      }
      contains_banned: { Args: { p: string }; Returns: boolean }
      delete_my_comment: { Args: { p_comment: string }; Returns: undefined }
      episode_visible: { Args: { p_episode: string }; Returns: boolean }
      generate_nickname: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
      is_latest_episode: { Args: { p_episode: string }; Returns: boolean }
      is_member: { Args: never; Returns: boolean }
      nickname_available: { Args: { p: string }; Returns: boolean }
      nickname_check: { Args: { p: string }; Returns: string }
      nickname_format_ok: { Args: { p: string }; Returns: boolean }
      prepare_withdrawal: { Args: { p_user: string }; Returns: undefined }
      set_marketing_consent: { Args: { p_agreed: boolean }; Returns: boolean }
      strip_kakao_profile: { Args: { p: Json }; Returns: Json }
      withdraw_reserve_and_snapshot: {
        Args: { p_nickname: string; p_user: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const


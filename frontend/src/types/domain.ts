export type AgentName = "manager" | "lead_qualifier" | "offer_builder" | "reviewer" | "design_director";

export type AgentStatus =
  | "idle"
  | "moving"
  | "meeting"
  | "working"
  | "reviewing"
  | "completed"
  | "failed";

export type AgentZone =
  | "desk_manager"
  | "desk_qualifier"
  | "desk_builder"
  | "desk_reviewer"
  | "desk_design_director"
  | "meeting_room"
  | "lounge";

export interface AgentState {
  name: AgentName;
  status: AgentStatus;
  current_zone: AgentZone;
  updated_at: string;
}

export interface TaskHistoryItem {
  id: string;
  title: string;
  details: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ManagerOutput {
  summary?: string;
  routing_decision?: string;
  priority?: string;
  assumptions?: string[];
}

export interface QualifierOutput {
  lead_quality?: string;
  fit_score?: number;
  validated_requirements?: string[];
  risks?: string[];
  next_action?: string;
}

export interface OfferBuilderOutput {
  offer_name?: string;
  price_range?: string;
  delivery_timeline?: string;
  deliverables?: string[];
  rationale?: string;
}

export interface ReviewerOutput {
  approval?: boolean;
  risk_level?: string;
  notes?: string[];
  final_recommendation?: string;
}

export interface TaskOutputs {
  manager: ManagerOutput;
  qualifier: QualifierOutput;
  offer_builder: OfferBuilderOutput;
  reviewer: ReviewerOutput;
  design_layout_builder?: DesignLayout;
}

export interface TaskDetailResponse {
  task: TaskHistoryItem;
  outputs: TaskOutputs;
}

export interface ClientProposal {
  title: string;
  scope: string[];
  timeline: string;
  investment: string;
  compliance: string;
  outcome: string;
}

export interface ClientProposalResponse {
  proposal: ClientProposal;
}

export interface DesignBrief {
  concept_title: string;
  design_vision: string;
  target_emotion: string;
  visual_style: string;
  brand_impression: string;
  homepage_storyline: string;
  page_concepts: string[];
  palette_direction: string;
  typography_direction: string;
  ui_patterns: string[];
  motion_direction: string;
  premium_elements: string[];
}

export interface DesignBriefResponse {
  design_brief: DesignBrief;
}

export type ArtboardKind = "desktop" | "tablet" | "mobile";

export type DesignComponentType =
  | "hero_split"
  | "services_grid_cards"
  | "testimonials_cards"
  | "contact_form"
  | "trust_strip"
  | "footer_links"
  | "emergency_callout"
  | "image";

export interface DesignSystem {
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    surface?: string;
    text?: string;
    muted?: string;
    text_muted?: string;
  };
  typography?: {
    font_heading?: string;
    font_body?: string;
    heading_font?: string;
    body_font?: string;
    heading_size?: string;
    body_size?: string;
    h1_size?: string;
    h2_size?: string;
  };
  spacing?: {
    section_gap?: number | string;
    section_padding?: string;
    card_gap?: number | string;
    element_gap?: number | string;
  };
  radius?: {
    card?: number | string;
    button?: number | string;
    input?: number | string;
  };
}

export interface DesignLayoutBlock {
  id: string;
  type: string;
  title?: string;
  subtitle?: string;
  text?: string;
  items?: string[];
  ctas?: string[];
  image_hint?: string;
}

export interface SectionContent {
  headline?: string;
  subheadline?: string;
  primary_cta?: string;
  secondary_cta?: string;
  image_hint?: string;
  title?: string;
  subtitle?: string;
  cards?: Array<{ title?: string; description?: string; icon?: string }>;
  testimonials?: Array<{ quote?: string; author?: string; role?: string }>;
  fields?: Array<{ name?: string; type?: string; placeholder?: string }>;
  submit_label?: string;
  badges?: string[];
  logos_hint?: string;
  columns?: Array<{ title?: string; links?: string[] }>;
  copyright?: string;
  cta?: string;
  urgency?: string;
  alt?: string;
  caption?: string;
  src_hint?: string;
}

export interface DesignLayoutSection {
  id: string;
  name: string;
  purpose?: string;
  component_type?: DesignComponentType | string;
  style?: Record<string, unknown>;
  content?: SectionContent;
  layout?: Record<string, unknown>;
  visual_tokens?: string[];
  blocks: DesignLayoutBlock[];
}

export interface DesignLayoutArtboard {
  width: number;
  background: string;
  sections: DesignLayoutSection[];
}

export interface DesignDirectorOutput {
  design_archetype?: string;
  layout_family?: string;
  hero_variant?: string;
  services_variant?: string;
  testimonials_variant?: string;
  contact_variant?: string;
  trust_variant?: string;
  visual_mood?: string;
  density?: string;
  cta_style?: string;
  palette_family?: string;
  typography_mode?: string;
}

export interface DesignLayout {
  project_name: string;
  section_order: string[];
  design_system?: DesignSystem;
  design_director?: DesignDirectorOutput;
  styles: Record<string, unknown>;
  artboards: Record<ArtboardKind, DesignLayoutArtboard>;
}

export interface DesignLayoutResponse {
  design_layout: DesignLayout;
}

export interface EventMessage {
  type:
    | "task_created"
    | "agent_assigned"
    | "agent_moving"
    | "agent_status_changed"
    | "task_log"
    | "task_completed"
    | "task_failed";
  task_id: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

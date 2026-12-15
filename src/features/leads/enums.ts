export enum LeadStage {
  Inbox = "inbox",
  Contact = "contact",
  FollowUp = "follow_up",
  Won = "won",
  Lost = "lost",
}

export enum LeadSource {
  Manual = "manual",
  Meta = "meta",
  Facebook = "facebook",
  Instagram = "instagram",
}

export const sourceLabels: Record<LeadSource, string> = {
  [LeadSource.Manual]: "Qo‘lda",
  [LeadSource.Meta]: "Meta Lead Ads",
  [LeadSource.Facebook]: "Facebook",
  [LeadSource.Instagram]: "Instagram",
};

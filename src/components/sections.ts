/** The monograph's four chapters, shared by the header, sidebar and footer. */
export const SECTIONS = [
  { id: "catalogue", no: "01", label: "Catalogue" },
  { id: "plates", no: "02", label: "Plates" },
  { id: "biography", no: "03", label: "Biography" },
  { id: "inquiry", no: "04", label: "Inquiry" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

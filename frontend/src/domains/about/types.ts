/** Leader as shown on a Leadership card. */
export type Leader = {
  id: string;
  name: string;
  role: string;
  image: string;
};

/** Backend `Team` item from GET /api/teams/public (only the fields we use). */
export type TeamApiItem = {
  id: string;
  fullName: string;
  designation: string;
  teamImageUrl: string;
};

/** Certificate image as shown in the Certifications row. */
export type Certificate = {
  id: string;
  src: string;
  alt: string;
};

/** Backend `Certification` item from GET /api/certifications/public (only the fields we use). */
export type CertificationApiItem = {
  id: string;
  certificateImageUrl: string;
};

/** Backend `Client` item from GET /api/clients/published (only the fields we use). */
export type ClientApiItem = {
  id: string;
  name: string;
  logoUrl: string;
};

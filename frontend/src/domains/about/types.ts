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

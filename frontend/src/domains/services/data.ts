import type { Metadata } from "next";

export type Service = {
  title: readonly string[];
  cardTitle?: readonly string[];
  summary?: string;
  imageAlt: string;
  overview: readonly string[];
  scope: readonly { title: string; description: string }[];
};

export const services = {
  "industrial-construction": {
    title: [
      "Industrial & Factory",
      "Construction"
    ],
    imageAlt: "Workers and cranes at an industrial construction site",
    overview: [
      "Industrial projects bring together large structures, building systems and the needs of daily operations. Sri Satya Constructions delivers factory and industrial buildings with a focus on quality, safety and disciplined execution.",
      "We coordinate civil and structural works with associated building services so that construction supports how the facility will be used."
    ],
    scope: [
      {
        title: "Factory and industrial buildings",
        description: "Civil construction for factory and industrial facilities."
      },
      {
        title: "Foundations and structural works",
        description: "Foundations, structural frames, floors and other load-bearing elements."
      },
      {
        title: "Building envelope",
        description: "Civil works for walls, roofing interfaces and external openings."
      },
      {
        title: "Building services coordination",
        description: "Coordination of service routes and interfaces with the structure."
      }
    ]
  },
  "residential-construction": {
    title: [
      "Residential & Multi-Storey",
      "Construction"
    ],
    imageAlt: "Multi-storey residential buildings under construction",
    overview: [
      "Sri Satya Constructions delivers residential structures and multi-storey civil works, from the building shell and core to shared amenities such as clubhouses.",
      "We coordinate the structural sequence floor by floor, with attention to workmanship and the interfaces that later finishes and services depend on."
    ],
    scope: [
      {
        title: "Residential structures",
        description: "Civil and structural works for multi-storey residential buildings."
      },
      {
        title: "Shell and core works",
        description: "Foundations, structural frames, floor slabs, stairs and cores."
      },
      {
        title: "Clubhouse construction",
        description: "Civil construction for clubhouses and shared amenity spaces."
      },
      {
        title: "Finishes and services coordination",
        description: "Coordination where civil works meet building services and finishes."
      }
    ]
  },
  "infrastructure-development": {
    title: [
      "Site Development &",
      "Infrastructure"
    ],
    summary: "Site formation, road construction, cross-drainage, stormwater drainage and rainwater harvesting.",
    cardTitle: [
      "Site Development",
      "& Infrastructure"
    ],
    imageAlt: "Paved access roads between graded plots",
    overview: [
      "We prepare sites for construction and use by shaping the land, building access roads and putting drainage in place.",
      "Road levels, drainage routes and water management are planned together so access and runoff work across the whole site."
    ],
    scope: [
      {
        title: "Site formation",
        description: "Earthworks, grading and preparation to establish site levels."
      },
      {
        title: "Road construction",
        description: "Internal roads and access routes to connect the site."
      },
      {
        title: "Cross-drainage and stormwater",
        description: "Drainage crossings and channels to carry runoff across and away from the site."
      },
      {
        title: "Rainwater harvesting",
        description: "Civil works for collecting and managing rainwater on site."
      }
    ]
  },
  "building-services-utilities": {
    title: [
      "Building Services",
      "& Utilities"
    ],
    imageAlt: "Building plans, hard hats and an architectural model",
    overview: [
      "Reliable building services depend on coordinating routes, equipment locations and access before installation begins. Sri Satya Constructions delivers electrical works, water supply, underground drainage and HVAC as part of its building services scope.",
      "We coordinate these systems with the civil and structural works, taking into account access for operation and maintenance."
    ],
    scope: [
      {
        title: "Electrical works",
        description: "Electrical works and coordination of routes with other trades."
      },
      {
        title: "Water supply",
        description: "Water supply lines and connections within the agreed building scope."
      },
      {
        title: "Underground drainage (UGD)",
        description: "Below-ground drainage networks and their connection points."
      },
      {
        title: "HVAC and related services",
        description: "Heating, ventilation and air conditioning works coordinated with the building layout."
      }
    ]
  },
} as const satisfies Record<string, Service>;

export type ServiceSlug = keyof typeof services;

export function getServiceMetadata(slug: ServiceSlug): Metadata {
  const service = services[slug];

  return {
    title: service.title.join(" "),
    description: service.overview[0],
  };
}

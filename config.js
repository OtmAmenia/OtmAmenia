/* Organizer settings. This file is public when the site is published.
   Never put passwords, Zoom meeting URLs, or private credentials here. */
window.RETREAT_CONFIG = {
  // These are public client values. Never add a Supabase secret/service-role key here.
  supabaseUrl: "https://fnilnpmmorqvcxeclhhq.supabase.co",
  supabasePublishableKey: "sb_publishable_17VCnXu2B9kSWT78Qn__5w_VgTcw4GA",
  welcomeMessage: "Welcome to the OTM Amenia Christmas Retreat! We're so excited to have you join us for a special day of worship, fellowship, Bible study, prayer, and reflection. This website is your central place to find everything you need to know about the retreat. Explore the schedule, find important announcements, share a comment with other participants, and access retreat information. We can't wait to experience this special day together!",
  flyerPath: "assets/retreat-poster.png",
  logoPath: "assets/otm-logo-transparent.png", // Shared official image used in the header and hero.
  protectedZoomInfoUrl: "", // URL of a separate Cloudflare Access protected page.
  announcements: [
    { label: "Welcome", text: "Retreat details and announcements will be shared here as they are confirmed." },
    { label: "A note for participants", text: "Please check this page again before retreat day for any updates." }
  ]
};

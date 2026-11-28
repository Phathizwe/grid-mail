import { site } from "./site";

/**
 * What the privacy page (/privacy) says about the company, in its own words: fill it with what's true of this
 * company and this site, and change it when the site starts collecting something new (a form, a sign-up, a
 * newsletter). The page adds by itself what the site's setup decides: the store's payments once it sells
 * (Stripe), Meta's ads tracking once Meta is connected, the page views every site has, and how anyone can
 * ask for their data or have it deleted.
 *
 * Never name the services Brainer itself uses to run the company (its email delivery, its lead sources):
 * "our email delivery provider" is the whole of it.
 */
export const privacy = {
  /** Who runs the site, as people know the business. */
  company: site.name,
  /** Where people write about their data: the company's own address. */
  contactEmail: "",
  /** Where the business is based (a country), when the founder has said. */
  basedIn: "",
  /** When this page last changed, as YYYY-MM-DD. */
  updated: "",
  /**
   * What the site collects from people and why, beyond what the page adds by itself, one line each:
   * what, why, and the legal basis ("to provide the service", "your consent", "our legitimate interest").
   */
  collects: [
    // { what: "Your email and password, when you sign up", why: "to give you an account", basis: "to provide the service" },
  ] as { what: string; why: string; basis: string }[],
  /** Anyone else who receives people's data, beyond what the page adds by itself: { name, why }. */
  services: [] as { name: string; why: string }[],
  /** Whether the company emails people who agreed to hear from it (outreach): the page says how to stop it. */
  emailsPeople: true,
};

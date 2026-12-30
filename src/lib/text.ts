import { people } from '../data/people';
import { profile } from '../data/profile';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function personLink(key: string): string {
  const person = people[key];
  if (!person) throw new Error(`"${key}" is not listed in src/data/people.ts`);
  return `<a href="${escape(person.url)}">${escape(person.name)}</a>`;
}

/** Turns [[name]] into a link to that person. */
export const withPeople = (text: string) =>
  escape(text).replace(/\[\[([\w-]+)\]\]/g, (_, key: string) => personLink(key));

/** Picks the confirmed wording once the PhD place is confirmed. */
export const wording = (text: string, whenConfirmed?: string) =>
  profile.phdConfirmed && whenConfirmed ? whenConfirmed : text;

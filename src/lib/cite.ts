import type { VerifiedSource, CitationStyle } from './types';

function joinAuthors(authors: string[], style: CitationStyle): string {
  if (authors.length === 0) return 'Unknown author';
  if (style === 'apa') {
    // Last, F. M., Last, F. M., & Last, F. M.
    const formatted = authors.map((name) => toLastFirstInitial(name));
    if (formatted.length === 1) return formatted[0];
    if (formatted.length === 2) return `${formatted[0]}, & ${formatted[1]}`;
    return `${formatted.slice(0, -1).join(', ')}, & ${formatted[formatted.length - 1]}`;
  }
  if (style === 'mla') {
    // Last, First, and First Last. (3+ uses et al.)
    if (authors.length === 1) return toLastFirst(authors[0]);
    if (authors.length === 2) return `${toLastFirst(authors[0])}, and ${toFirstLast(authors[1])}`;
    return `${toLastFirst(authors[0])}, et al.`;
  }
  if (style === 'harvard') {
    const formatted = authors.map((name) => toLastFirstInitial(name));
    if (formatted.length === 1) return formatted[0];
    return `${formatted.slice(0, -1).join(', ')} and ${formatted[formatted.length - 1]}`;
  }
  if (style === 'vancouver') {
    // Last FM, Last FM (no periods in initials), et al. after 6
    const formatted = authors.map((name) => {
      const parts = name.trim().split(/\s+/);
      if (parts.length === 1) return parts[0];
      const last = parts.pop()!;
      return `${last} ${parts.map((p) => p[0]).join('')}`;
    });
    return formatted.length > 6 ? `${formatted.slice(0, 6).join(', ')}, et al.` : formatted.join(', ');
  }
  // chicago
  if (authors.length === 1) return toLastFirst(authors[0]);
  if (authors.length <= 3)
    return authors.map((a, i) => (i === 0 ? toLastFirst(a) : toFirstLast(a))).join(', ');
  return `${toLastFirst(authors[0])}, et al.`;
}

function toLastFirst(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts.pop()!;
  const first = parts.join(' ');
  return `${last}, ${first}`;
}

function toFirstLast(name: string): string {
  return name.trim();
}

function toLastFirstInitial(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const last = parts.pop()!;
  const initials = parts.map((p) => `${p[0]}.`).join(' ');
  return `${last}, ${initials}`;
}

export function formatCitation(src: VerifiedSource, style: CitationStyle): string {
  const authors = joinAuthors(src.authors, style);
  const year = src.year ?? 'n.d.';

  if (style === 'apa') {
    // Author, A. A. (Year). Title. Journal, DOI.
    let cite = `${authors} (${year}). ${src.title}.`;
    if (src.journal) cite += ` *${src.journal}*.`;
    if (src.doi) cite += ` https://doi.org/${src.doi}`;
    else if (src.url) cite += ` ${src.url}`;
    return cite;
  }

  if (style === 'mla') {
    // Last, First. "Title." *Journal*, Year, DOI.
    let cite = `${authors}. "${src.title}."`;
    if (src.journal) cite += ` *${src.journal}*`;
    cite += `, ${year}.`;
    if (src.doi) cite += ` https://doi.org/${src.doi}`;
    else if (src.url) cite += ` ${src.url}`;
    return cite;
  }

  if (style === 'harvard') {
    let cite = `${authors} (${year}) '${src.title}'`;
    if (src.journal) cite += `, *${src.journal}*`;
    cite += '.';
    if (src.doi) cite += ` Available at: https://doi.org/${src.doi}`;
    else if (src.url) cite += ` Available at: ${src.url}`;
    return cite;
  }

  if (style === 'vancouver') {
    let cite = `${authors}. ${src.title}.`;
    if (src.journal) cite += ` *${src.journal}*.`;
    cite += ` ${year}.`;
    if (src.doi) cite += ` doi:${src.doi}`;
    else if (src.url) cite += ` ${src.url}`;
    return cite;
  }

  // chicago (notes-bibliography simplified)
  let cite = `${authors}. "${src.title}."`;
  if (src.journal) cite += ` *${src.journal}*`;
  cite += ` (${year})`;
  if (src.doi) cite += `. https://doi.org/${src.doi}`;
  else if (src.url) cite += `. ${src.url}`;
  return cite + '.';
}

import { redirect } from 'next/navigation';

/**
 * /styles has no page of its own — the styles live at /styles/compare (the
 * overview) and /styles/[slug]. Sending the bare path there keeps the "Styles"
 * nav destination valid instead of 404ing when typed or linked directly.
 */
export default function StylesIndex() {
  redirect('/styles/compare');
}

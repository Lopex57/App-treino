const paths={
  calendar:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  dumbbell:'M2 12h20 M5 7v10 M8 5v14 M16 5v14 M19 7v10',
  history:'M3 11a9 9 0 1 1 3 8 M3 5v6h6 M12 7v5l3 2',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  copy:'M9 9h11v12H9z M5 15H3V3h12v2',
  plus:'M5 12h14M12 5v14', left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
  close:'M6 6l12 12M18 6 6 18',play:'M6 4v16l13-8z',
  edit:'M4 16 16 4l4 4L8 20l-5 1z M13 7l4 4',
  dots:'M5 12h.2M12 12h.2M19 12h.2',
  down:'M12 4v16m-6-6 6 6 6-6',up:'M12 20V4m-6 6 6-6 6 6',
  trash:'M4 6h16 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v7M14 10v7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  check:'M4 12l5 5L20 6', sync:'M3 10a9 9 0 0 1 16-4l2 3 M21 4v5h-5M21 14a9 9 0 0 1-16 4l-2-3 M3 20v-5h5',
  grip:'M8 6h.1 M8 12h.1 M8 18h.1 M15 6h.1 M15 12h.1 M15 18h.1'
}
export const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'" stroke-width="'+(['dots','grip'].includes(k)?3.2:1.85)+'"/></svg>'

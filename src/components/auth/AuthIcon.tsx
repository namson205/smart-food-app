import Svg, { Path } from 'react-native-svg';

const paths = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z M15 15l6 6',
  filter: 'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4m-9 2v4',
  home: 'M3 11l9-8 9 8 M5 10v11h5v-7h4v7h5V10',
  calendar: 'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M7 14h3m3 0h3',
  chat: 'M3 4h18v13H9l-6 4V4z M7 9h10m-10 4h6',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0z M4 21v-2a8 6 0 0 1 16 0v2',
  bowl: 'M3 12h18a9 9 0 0 1-18 0Zm5 9h8M8 9c-2-3 2-3 0-6m5 6c-2-3 2-3 0-6m4 6 4-7',
  email: 'M3 5h18v14H3z M3 6l9 7 9-7',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'M3 3l18 18M10 5.2a12 12 0 0 1 2-.2c6.5 0 10 7 10 7a20 20 0 0 1-3.3 4.1M6.2 6.2A20 20 0 0 0 2 12s3.5 7 10 7c2 0 3.7-.6 5.2-1.5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  leaf: 'M20 3C9 2 3 6 4 13a6 6 0 0 0 9 5c5-3 6-9 7-15ZM3 21 15 9',
  edit: 'M13.5 6.5l4 4M5 19l4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10L5 19Z',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  swap: 'M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4',
};

export function AuthIcon({ name, color, size = 20 }: {
  name: keyof typeof paths; color: string; size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={paths[name]} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

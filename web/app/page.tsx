// ClientFlow Landing Page - Redirect to home-page route
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/home-page');
}

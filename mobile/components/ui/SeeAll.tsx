import { Link, type Href } from 'expo-router';
import { Text } from 'react-native';

type Props = {
  href: Href;
  label?: string;
};

export function SeeAll({ href, label = 'See all' }: Props) {
  return (
    <Link href={href} className="min-h-11 justify-center px-1.5">
      <Text className="font-sans-semibold text-[13px] text-primary">{label}</Text>
    </Link>
  );
}

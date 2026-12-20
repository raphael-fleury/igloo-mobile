import { Text } from '@/components/atoms/text';
import { formatCount } from '@/utils/format-count';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

type ProfileFollowLinkProps = {
  username: string;
  count: number;
};

type ProfileFollowCountLinkProps = ProfileFollowLinkProps & {
  relationship: 'followers' | 'following';
};

function ProfileFollowCountLink({
  username,
  count,
  relationship,
}: Readonly<ProfileFollowCountLinkProps>) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const navigate = () => {
    if (relationship === 'followers') {
      router.push({
        pathname: '/profiles/[username]/followers',
        params: { username },
      });
    } else {
      router.push({
        pathname: '/profiles/[username]/following',
        params: { username },
      });
    }
  };

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`View ${formatCount(count)} ${relationship}`}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      onPress={navigate}
    >
      <Text variant="caption" style={isHovered && styles.hovered}>
        <Text variant="caption" style={styles.count}>
          {formatCount(count)}
        </Text>{' '}
        {relationship}
      </Text>
    </Pressable>
  );
}

export function ProfileFollowersLink(props: Readonly<ProfileFollowLinkProps>) {
  return <ProfileFollowCountLink {...props} relationship="followers" />;
}

export function ProfileFollowingLink(props: Readonly<ProfileFollowLinkProps>) {
  return <ProfileFollowCountLink {...props} relationship="following" />;
}

const styles = StyleSheet.create({
  count: {
    fontWeight: 700,
  },
  hovered: {
    textDecorationLine: 'underline',
  },
});

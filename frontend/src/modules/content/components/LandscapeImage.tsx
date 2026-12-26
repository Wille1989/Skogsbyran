import { SiteImage } from '@/modules/content/components/SiteImage';

type LandscapeImageProps = {
    sizes: string;
    loading?: 'lazy' | 'eager';
};

export function LandscapeImage({ sizes, loading }: LandscapeImageProps) {
    return (
        <SiteImage
            imageKey="landscape"
            src="/images/landscape.webp"
            srcSet="/images/landscape-480.webp 480w, /images/landscape-800.webp 800w, /images/landscape.webp 1122w"
            sizes={sizes}
            width={1122}
            height={1402}
            loading={loading}
            decoding="async"
            alt=""
        />
    );
}

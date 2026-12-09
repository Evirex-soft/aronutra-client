const nextConfig = {
  reactStrictMode: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "aronutra-assets.s3.ap-south-1.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;

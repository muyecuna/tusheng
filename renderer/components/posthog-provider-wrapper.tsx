/**
 * 匿名数据收集已禁用（图昇二改版）：不再向上游 PostHog 上报任何用户数据。
 * 保留组件外壳以维持 _app.tsx 结构。
 */
const PostHogProviderWrapper = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return <>{children}</>;
};

export default PostHogProviderWrapper;

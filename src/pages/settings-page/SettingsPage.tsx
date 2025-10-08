import AnimatedContainer from "@/components/animation/AnimatedContainer";
import Layout from "@/components/layout/Layout";

export default function SettingsPage() {
  return (
    <Layout>
      <AnimatedContainer duration={0.15} animation="blur" className="px-5">
        SettingsPage
      </AnimatedContainer>
    </Layout>
  );
}

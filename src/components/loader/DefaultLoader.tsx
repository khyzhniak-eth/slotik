import AnimatedContainer from "../animation/AnimatedContainer";
import { LoaderCircle } from "lucide-react";

const Loader = () => {
  return (
    <div
      className="fixed inset-0 flex flex-col 
      justify-center items-center w-full h-screen min-h-screen overflow-hidden bg-white"
    >
      <AnimatedContainer
        animation="bounce"
        duration={0.15}
        className="absolute max-w-full mb-[5vh]"
      >
        <LoaderCircle className="w-16 h-16 text-orange animate-spin" />
      </AnimatedContainer>
    </div>
  );
};

export default Loader;

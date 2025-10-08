import Logo from "@/assets/svg/logo.svg";
import SplitText from "../animation/SplitText";
import AnimatedContainer from "../animation/AnimatedContainer";

const Loader = () => {
  return (
    <div className="fixed inset-0 flex flex-col justify-center items-center w-full h-screen min-h-screen overflow-hidden bg-orange-gradient">
      <AnimatedContainer
        animation="scale"
        className="absolute max-w-full mb-[5vh]"
      >
        <img src={Logo} alt="logo" />
      </AnimatedContainer>

      <AnimatedContainer
        animation="slideUp"
        className="w-4/5 fixed bottom-[70px] text-center"
      >
        <div className="p-1 border border-white rounded-2xl">
          <div
            className="h-6 bg-white rounded-2xl"
            style={{
              animation: "progressAnimation 6s ease-out forwards",
            }}
          ></div>
        </div>
        <div className="mt-4 text-montserrat-semibold-xl text-white">
          <SplitText text={"Loading..."} />
        </div>
      </AnimatedContainer>

      <style>{`
        @keyframes progressAnimation {
          0% {
            width: 0%;
            background-color: #ffffff;
          }
          100% {
            width: 100%;
            background-color: #f3f3f3;
          }
        }
      `}</style>
    </div>
  );
};

export default Loader;

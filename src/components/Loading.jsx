import React from "react";
import { motion } from "framer-motion";
import { BsLightbulbFill } from "react-icons/bs";

const Loading = () => {
  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-black/5 backdrop-blur-sm z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="text-center">
        {/* Bóng đèn container */}
        <motion.div
          className="relative inline-block"
          animate={{
            y: [-10, 0, -10],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            y: {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            },
            rotate: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          {/* Light rays */}
          <motion.div
            className="absolute -inset-6"
            animate={{
              opacity: [0, 0.5, 0],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 bg-yellow-200/50"
                style={{
                  height: "24px",
                  left: "50%",
                  top: "50%",
                  transform: `rotate(${i * 45}deg) translateY(-24px)`,
                  transformOrigin: "50% 100%",
                }}
                animate={{
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
              />
            ))}
          </motion.div>

          {/* Main light bulb icon */}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative"
          >
            {/* Shadow bulb */}
            <BsLightbulbFill className="text-5xl text-yellow-100" />

            {/* Glowing bulb */}
            <motion.div
              className="absolute inset-0 text-5xl text-yellow-400"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <BsLightbulbFill />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Loading text */}
        <div className="mt-6 flex items-center justify-center gap-1.5">
          {["Đ", "a", "n", "g", " ", "t", "ả", "i", ".", ".", "."].map(
            (letter, i) => (
              <motion.span
                key={i}
                className="text-gray-600 text-lg font-medium inline-block"
                animate={{
                  y: [-2, 2, -2],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  y: {
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.1,
                  },
                  opacity: {
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.1,
                  },
                }}
              >
                {letter}
              </motion.span>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Loading;

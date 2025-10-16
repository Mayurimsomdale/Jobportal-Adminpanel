import React from "react";
import { motion } from "framer-motion";
import { Calendar, Users, Rocket, Server } from "lucide-react";

const AboutSection = () => {
  const milestones = [
    {
      year: "2015",
      icon: Rocket,
      title: "Foundation",
      description: "Started with vision to transform telecom",
      color: "bg-blue-500",
    },
    {
      year: "2018",
      icon: Users,
      title: "Team Growth",
      description: "Expanded to 100+ skilled engineers",
      color: "bg-purple-500",
    },
    {
      year: "2024",
      icon: Server,
      title: "IT Solutions",
      description: "Delivering end-to-end managed services",
      color: "bg-green-500",
    },
    {
      year: "2025",
      icon: Calendar,
      title: "Pan India",
      description: "Leading 5G & IoT solutions nationwide",
      color: "bg-orange-500",
    },
  ];

  return (
    <section
      id="about"
      className="w-full overflow-x-hidden pt-12 pb-10 sm:pt-16 sm:pb-12 md:pt-20 md:pb-16 lg:pt-24 lg:pb-20 xl:pt-28 xl:pb-24 bg-gradient-to-r from-white to-white"
    >
      <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-10 lg:gap-12 xl:gap-16 items-stretch">
          {/* LEFT: TEXT CONTENT */}
          <div className="bg-white p-4 xs:p-5 sm:p-6 md:p-8 lg:p-9 xl:p-10 rounded-xl sm:rounded-2xl shadow-lg border-l-4 border-blue-500 h-full flex flex-col justify-between">
            <div>
              <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-3xl lg:text-4xl xl:text-4xl font-bold text-gray-900 mb-3 xs:mb-4 sm:mb-5 md:mb-6 leading-tight">
                About <span className="text-blue-600">Insta ICT</span>
              </h2>

              <p className="text-gray-800 text-xs xs:text-sm sm:text-base md:text-base lg:text-lg mb-3 xs:mb-4 leading-relaxed">
                <strong>
                  <span className="text-blue-600">Insta ICT</span>{" "}
                  <span className="text-yellow-500">Solutions</span>
                </strong>{" "}
                has been delivering exceptional Telecom, ICT, and IT services
                since 2015. Our team of{" "}
                <strong className="text-blue-400">100+ skilled engineers</strong>{" "}
                is spread across India to serve 4G, 5G, IoT, and enterprise
                solutions.
              </p>

              <p className="text-gray-800 text-xs xs:text-sm sm:text-base md:text-base lg:text-lg leading-relaxed">
                Our leadership boasts{" "}
                <strong className="text-blue-400">
                  100+ years of combined experience
                </strong>
                , and we are certified with{" "}
                <span className="text-blue-400 font-medium">
                  ISO 9001, 14001, 27001, and 45001
                </span>{" "}
                to ensure best-in-class quality and compliance.
              </p>
            </div>

            <a
              href="#services"
              className="mt-5 xs:mt-6 sm:mt-7 md:mt-8 inline-block px-5 xs:px-6 sm:px-7 md:px-8 bg-blue-600 text-white py-2 xs:py-2.5 sm:py-3 text-xs xs:text-sm sm:text-base md:text-base lg:text-lg rounded-full font-semibold shadow-lg hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 self-start text-center min-w-fit"
            >
              Explore Our Services
            </a>
          </div>

          {/* RIGHT: TIMELINE */}
          <div className="relative flex flex-col justify-center px-1 xs:px-2 sm:px-4 md:px-6 py-3 xs:py-4 sm:py-6 md:py-8">
            {/* Vertical line */}
            <div className="absolute left-4 xs:left-5 sm:left-7 md:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-purple-200 to-orange-200"></div>

            <div className="space-y-3 xs:space-y-4 sm:space-y-5 md:space-y-6">
              {milestones.map((milestone, index) => {
                const Icon = milestone.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.15,
                      type: "spring",
                      stiffness: 100,
                    }}
                    viewport={{ once: true }}
                    className="relative flex items-start gap-2 xs:gap-3 sm:gap-4"
                  >
                    {/* Dot Icon */}
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      transition={{ duration: 0.5 }}
                      className={`${milestone.color} z-10 p-1.5 xs:p-2 sm:p-2.5 md:p-3 rounded-full shadow-lg flex-shrink-0`}
                    >
                      <Icon className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5 text-white" />
                    </motion.div>

                    {/* Milestone Content */}
                    <motion.div
                      whileHover={{ x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="bg-white rounded-lg sm:rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-2.5 xs:p-3 sm:p-4 flex-1 border border-gray-100"
                    >
                      <div className="flex items-center gap-2 mb-1 xs:mb-1.5 sm:mb-2">
                        <span className="text-xs xs:text-sm sm:text-base font-bold text-gray-900">
                          {milestone.year}
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-r from-gray-300 to-transparent"></div>
                      </div>

                      <h3 className="text-xs xs:text-xs sm:text-sm md:text-sm font-semibold text-gray-900 mb-0.5 xs:mb-1">
                        {milestone.title}
                      </h3>

                      <p className="text-xs xs:text-xs sm:text-sm text-gray-600 leading-snug">
                        {milestone.description}
                      </p>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Decorative End Dot */}
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              viewport={{ once: true }}
              className="absolute left-4 xs:left-5 sm:left-7 md:left-8 bottom-0 w-2.5 xs:w-3 sm:w-3.5 md:w-4 h-2.5 xs:h-3 sm:h-3.5 md:h-4 bg-gradient-to-br from-orange-400 to-red-500 rounded-full transform -translate-x-1/2 shadow-lg"
            ></motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
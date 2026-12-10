import { motion } from "framer-motion";
import HiringStageChart from "./charts/HiringStageChart";
import JobsStatusChart from "./charts/JobsStatusChart";
import ApplicationsTrendChart from "./charts/ApplicationsTrendChart";

const RecruitmentAnalytics = () => {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Recruitment Analytics
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Understand your hiring performance and recruitment activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <HiringStageChart />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <JobsStatusChart />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ApplicationsTrendChart />
      </motion.div>
    </section>
  );
};

export default RecruitmentAnalytics;

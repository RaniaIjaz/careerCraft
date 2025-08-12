// "use client";

// import { useEffect, useState } from "react";

// export default function SkillGapPage() {
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     async function fetchSkillGap() {
//       try {
//         const res = await fetch("/api/skill-gap");
//         if (!res.ok) throw new Error("Failed to fetch skill gap data");
//         const result = await res.json();
//         setData(result);
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchSkillGap();
//   }, []);

//   if (loading) return <p className="text-center">Loading skill gap insights...</p>;
//   if (error) return <p className="text-red-500">{error}</p>;

//   return (
//     <div className="p-6">
//       <h1 className="text-2xl font-bold">Skill Gap Analysis</h1>

//       {data && (
//         <div className="mt-4 p-4 border rounded-lg shadow-lg bg-white">
//           <h2 className="text-xl font-semibold">Missing Skills</h2>
//           <ul className="list-disc pl-5">
//             {data.missingSkills.map((skill, index) => (
//               <li key={index}>{skill}</li>
//             ))}
//           </ul>

//           <h2 className="text-xl font-semibold mt-4">Recommended Courses</h2>
//           <ul className="list-disc pl-5">
//             {data.recommendedCourses.map((course, index) => (
//               <li key={index}>
//                 <a href={course.url} target="_blank" rel="noopener noreferrer" className="text-blue-600">
//                   {course.name} - {course.platform}
//                 </a>
//               </li>
//             ))}
//           </ul>

//           <h2 className="text-xl font-semibold mt-4">Career Recommendations</h2>
//           <ul className="list-disc pl-5">
//             {data.careerRecommendations.map((career, index) => (
//               <li key={index}>{career}</li>
//             ))}
//           </ul>

//           <p className="mt-4 font-semibold">Confidence Score: {data.confidenceScore}%</p>
//         </div>
//       )}
//     </div>
//   );
// }




"use client";

import { useEffect, useState } from "react";

export default function SkillGapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSkillGap() {
      try {
        const res = await fetch("/api/skill-gap");
        if (!res.ok) throw new Error("Failed to fetch skill gap data");
        const result = await res.json();
        console.log(result);  // Log the response for debugging
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSkillGap();
  }, []);

  if (loading) return <div>Loading skill gap insights...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h1>Skill Gap Analysis</h1>
      {data && (
        <>
          <h2>Missing Skills</h2>
          <ul>
            {data.missingSkills?.length > 0
              ? data.missingSkills.map((skill, index) => (
                  <li key={index}>{skill}</li>
                ))
              : <li>No missing skills available</li>}
          </ul>

          <h2>Recommended Courses</h2>
          <ul>
            {data.recommendedCourses?.length > 0
              ? data.recommendedCourses.map((course, index) => (
                  <li key={index}>
                    <a href={course.url} target="_blank" rel="noopener noreferrer">
                      {course.name} - {course.provider}
                    </a>
                  </li>
                ))
              : <li>No recommended courses available</li>}
          </ul>

          <h2>Career Recommendations</h2>
          <ul>
            {data.careerRecommendations?.length > 0
              ? data.careerRecommendations.map((career, index) => (
                  <li key={index}>{career}</li>
                ))
              : <li>No career recommendations available</li>}
          </ul>

          <h2>Confidence Score: {data.confidenceScore ?? "No score available"}</h2>
        </>
      )}
    </div>
  );
}



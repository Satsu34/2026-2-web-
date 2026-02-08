"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Skill = {
  id: string;
  name: string;
  totalMinutes: number;
  category: string;
};

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    // 仮定: スキルデータを取得
    const mockSkills: Skill[] = [
      { id: "piano", name: "Piano Practice", totalMinutes: 420, category: "Music" },
      { id: "coding", name: "Coding Skills", totalMinutes: 480, category: "Tech" },
      { id: "language", name: "Language Learning", totalMinutes: 270, category: "Education" },
    ];
    setSkills(mockSkills);
  }, []);

  const formatTotal = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins} min`;
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-light mb-2 text-center">Build skills. Not burnout.</h1>
      <p className="text-lg text-gray-600 mb-8 text-center">No streaks. No guilt. Just honest progress.</p>
      <div className="grid grid-cols-1 gap-6">
        {skills.map((skill) => (
          <div key={skill.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <Link href={`/skills/${skill.id}`} className="block">
              <h2 className="text-xl font-medium mb-2">{skill.name}</h2>
              <p className="text-gray-500 mb-1">Total practiced: {formatTotal(skill.totalMinutes)}</p>
              <p className="text-sm text-gray-400">If you want: ~15 min/day (optional)</p>
            </Link>
            <div className="mt-4 flex justify-between items-center">
              <Link href={`/skills/${skill.id}/log`} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
                Log
              </Link>
              <Link href={`/skills/${skill.id}`} className="text-blue-500 underline text-sm">
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors">
          + Add Skill
        </button>
      </div>
      {/* 収益化要素 */}
      <div className="mt-12 p-4 bg-blue-50 border-l-4 border-blue-300 rounded">
        <p className="text-sm text-blue-800">
          Unlock premium features like advanced analytics and custom goals!
        </p>
      </div>
    </div>
  );
}
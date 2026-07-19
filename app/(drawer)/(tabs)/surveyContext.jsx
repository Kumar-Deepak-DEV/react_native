import { createContext, useState } from "react";

export const SurveyContext = createContext();

export function SurveyProvider({ children }) {
    const [count, setCount] = useState(0);
    const [survey, setSurvey] = useState([]);
    const [student, setStudent] = useState({
        name: "Deepak Kumar",
        age: 20,
        add: "Kalol, Gujarat",
        email: "deepak@example.com",
        phone: "+91 98765 43210",
        role: "Field Survey Officer",
        department: "Civil Engineering",
        employeeId: "EMP-2024-042",
        joinDate: "2024-08-01",
    });

    function inc() {
        setCount(prev => prev + 1);
    }

    const addSurvey = (s) => {
        setSurvey(prev => [...prev, s]);
    };

    return (
        <SurveyContext.Provider
            value={{ count, survey, student, setStudent, inc, setCount, setSurvey, addSurvey }}
        >
            {children}
        </SurveyContext.Provider>
    );
}
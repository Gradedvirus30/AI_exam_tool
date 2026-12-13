import "./App.css";

import {useState} from "react";
import { Analytics } from '@vercel/analytics/react';

import Upload from "./components/Upload";
import Study from "./components/Study";

function App(){

const [activeTab,setActiveTab]=
useState("upload");
const [notes, setNotes] = useState(null);


return(

<>
<div className="app">

<div className="sidebar">

<h2>AI Exam Assistant</h2>


<button
className={
activeTab==="upload"
?
"active"
:
""
}

onClick={()=>
setActiveTab("upload")
}
>

📄 Upload PDF

</button>


<button
className={
activeTab==="ask"
?
"active"
:
""
}

onClick={()=>
setActiveTab("ask")
}
>

❓ Ask

</button>


<button
className={
activeTab==="summary"
?
"active"
:
""
}

onClick={()=>
setActiveTab("summary")
}
>

📝 Summary

</button>


<button
className={
activeTab==="revision"
?
"active"
:
""
}

onClick={()=>
setActiveTab("revision")
}
>

🧠 Revision

</button>


<button
className={
activeTab==="quiz"
?
"active"
:
""
}

onClick={()=>
setActiveTab("quiz")
}
>

🎯 Quiz

</button>


<button
className={
activeTab==="flashcards"
?
"active"
:
""
}

onClick={()=>
setActiveTab("flashcards")
}
>

🗂 Flashcards

</button>

</div>


<div className="main">

<h1>Dashboard</h1>

{activeTab === "upload"
  ? <Upload notes={notes} onLoad={setNotes} />
  : <Study key={activeTab} mode={activeTab} notes={notes} />}

</div>

</div>

<Analytics />
</>

);

}

export default App;
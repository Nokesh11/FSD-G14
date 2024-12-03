import React, { useEffect, useState } from 'react';
import axios from 'axios';
import SectionTable from '../../components/SuperAdmin/SectionTable';

function Faculty() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{
    try{
    //   const fetchData = async () => {
    //     const result = await axios.get(`${process.env.REACT_APP_API_URL}/get-all-courses`);
    //     setData(result.data.courses);
    //     setLoading(false);
    //   }
    //   fetchData();
    }catch(e){
      console.log(e);
      setLoading(false);
    }
  })
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6 ml-5">Admin Dashboard</h1>
      <SectionTable title={"Faculty"} sections={data} />
    </div>
  )
}

export default Faculty
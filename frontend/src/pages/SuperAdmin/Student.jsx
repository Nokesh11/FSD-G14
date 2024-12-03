import React, { useEffect, useState } from 'react';
import axios from 'axios';
import View from '../../components/SuperAdmin/View';

function Student() {
  const [data, setData] = useState([
    { id: 1 },
    { id: 2 },
    { id: 3 },
    { id: 4 },
    { id: 5 },
    { id: 6 },
    { id: 7 },
    { id: 8 },
    { id: 9 },
    { id: 10 }
  ]);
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
  });

//   if(loading) return <p>Loading...</p>
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6 ml-5">Admin Dashboard</h1>
      <View title={"Student"} data={data} />
    </div>
  )
}

export default Student
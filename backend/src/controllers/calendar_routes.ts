import { Router } from 'express';
import { debugEnum, powerType } from '../shared';
import { Central } from '../models/central_db';

export const app = Router();

app.post('/edit-event', async (req, res) => 
{
    if (req.session!.authenticated === true )
    {
        const instID = req.session!.instID;
        const { events, date } = req.body;
        console.log(events, date);
        const userID = req.session!.userID;
        const type = req.session!.type;
        const result = await Central.getUser(userID, type, instID);
        if (result.message !== debugEnum.SUCCESS)
        {
            return res.status(401).json({message : result.message});
        }
        const col = result.col;
        let tasks = result.user!.tasks;
        tasks[date] = events;
        if (tasks[date].length === 0)
        {
            delete tasks[date];
        }
        console.log(tasks);
        col!.updateOne({_id : userID},{$set : {tasks : tasks}});
        return res.status(200).json({message : result.message});
    }
    return res.status(401).json({message : "Unauthorized"});
})

app.get('/get-events', async (req, res) => 
{
    if (req.session!.authenticated === true)
    {
        const instID = req.session!.instID;
        const userID = req.session!.userID;
        const type = req.session!.type;
        const result = await Central.getUser(userID, type, instID);
        if (result.message !== debugEnum.SUCCESS)
        {
            return res.status(401).json({message : result.message});
        }
        const user = result.user;
        const tasks = user!.tasks;
        console.log("authorized - get-events")
        return res.status(200).json({message : "success", "tasks" : tasks})
        
    }
    console.log("Unauthorized - get-events");
    console.log(req.session);
    return res.status(401).json({message : "Unauthorized"});
})
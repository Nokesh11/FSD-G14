import swaggerJSDoc from 'swagger-jsdoc';
import { PORT } from './config.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'College Management System API',
    version: '1.0.0',
    description: '',
  },
  servers: [
    {
      url: `http://0.0.0.0:${PORT}`, 
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['src/controllers/*.js'], 
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;

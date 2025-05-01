import swaggerJSDoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'College Management System API',
    version: '1.0.0',
    description: '',
  },
  servers: [
    {
      url: 'http://localhost:5000', 
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['src/controllers/*.js'], 
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;

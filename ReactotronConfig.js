// ReactotronConfig.js
import Reactotron from 'reactotron-react-native';
import {reactotronRedux} from 'reactotron-redux';
import {reactotronReactNative} from 'reactotron-react-native';

Reactotron.configure({
  name: 'React Native Demo',
  host: '192.168.2.110', // Replace with your PC’s IP address
  // secure: true,
  port: 9090, // Default Reactotron port
}) // Application name
  .useReactNative() // Adds all built-in React Native plugins
  .use(reactotronRedux()) // Redux plugin
  .connect(); // Connect to Reactotron

// Export the configured Reactotron
export default Reactotron;

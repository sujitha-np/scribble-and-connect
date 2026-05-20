import * as yup from 'yup';

// Login form
const LoginValidationSchema = yup.object().shape({
  email: yup.string().required('Required Field').email('Invalid Email'),
  password: yup.string().required('Required Field'),
});
const addContactValidationSchema = yup.object().shape({
  firstName: yup
    .string()
    .required('Required Field')
    .min(3, 'first name must be at least 3 characters'),

  lastName: yup
    .string()
    .required('Required Field')
    .min(1, 'last name must be at least 1 characters'),
  phone_number: yup.string().required('Required Field'),
  email: yup
    .string()
    .email('Invalid email')
    .matches(
      /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
      'Invalid email format',
    ),
  // .test(
  //   'phone validation',
  //   'Invalid Phone Number',
  //   value => value.length === 10,
  // ),
});
const updatePasswordvalidatiopnSchema = yup.object().shape({
  // old_password: yup.string().required('Required Field'),
  new_password: yup
    .string()
    .required('Required Field')
    .matches(
      /^.*(?=.{8,})((?=.*[!@#$%^&*()\-_=+{};:,<.>]){1})(?=.*\d)((?=.*[a-z]){1})((?=.*[A-Z]){1}).*$/,
      'weak password',
    ),
  confirm_new_password: yup
    .string()
    .required('Required Field')
    .oneOf([yup.ref('new_password'), null], 'Passwords  mismatch'),
});
export {addContactValidationSchema, updatePasswordvalidatiopnSchema};

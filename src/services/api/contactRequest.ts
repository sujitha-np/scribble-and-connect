import {contactEndPoints} from '../enums/contactEndPoints';
import {chatRequestInterface} from '../interfaces/chatInterfaces';
import {request} from '../requests/request';

/**
 * contact list axios request.
 * @returns Axios response.
 */
export const contactListRequest = async (param: chatRequestInterface) => {
  const {page, search} = param;
  const params = {
    page,
  };
  if (search) {
    params.search = search;
  }
  // const url = `${chatEndPoints.chatList}?search=${page}`;
  const response = await request
    // .get(`${Appconfig.BASE_URL}${chatEndPoints.contactSearch}${params}`)
    // .get(`${chatEndPoints.contactSearch}${params}`)
    .get(contactEndPoints.contactSearch, {params})

    .then(result => {
      return result;
    })
    .catch(error => {
      // console.warn('error');
      console.warn(error);
      return false;
    });
  return response;
};

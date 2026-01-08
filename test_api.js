const axios = require('axios');
const { decrypt } = require('./src/utils/encryption');

const API_URL = 'http://localhost:5001/api';
const GRAPHQL_URL = 'http://localhost:5001/graphql';

const runTests = async () => {
    const timestamp = Date.now();
    const adminEmail = `admin_${timestamp}@example.com`;
    const memberEmail = `member_${timestamp}@example.com`;

  try {
    console.log('--- STARTING TESTS ---');

    // 1. Register Admin
    console.log('1. Registering Admin...');
    await axios.post(`${API_URL}/users/register`, {
      name: 'Admin User',
      email: adminEmail,
      password: 'password123',
      role: 'Admin'
    });
    console.log('✅ Admin Registered');

    // 2. Register Member
    console.log('2. Registering Member...');
    await axios.post(`${API_URL}/users/register`, {
      name: 'Member User',
      email: memberEmail,
      password: 'password123',
      role: 'Member'
    });
    console.log('✅ Member Registered');

    // 3. Login Admin
    console.log('3. Logging in Admin...');
    const adminLogin = await axios.post(`${API_URL}/users/login`, {
      email: adminEmail,
      password: 'password123'
    });
    const adminTokenEncrypted = adminLogin.data.token;
    console.log('✅ Admin Logged In. Token:', adminTokenEncrypted.substring(0, 20) + '...');

    // 4. Login Member
    console.log('4. Logging in Member...');
    const memberLogin = await axios.post(`${API_URL}/users/login`, {
      email: memberEmail,
      password: 'password123'
    });
    const memberToken = memberLogin.data.token;
    console.log('✅ Member Logged In');

    // Headers
    const adminHeaders = { Authorization: `Bearer ${adminTokenEncrypted}` };
    const memberHeaders = { Authorization: `Bearer ${memberToken}` };

    // 5. Admin Add Book
    console.log('5. Admin Adding Book...');
    const uniqueISBN = 'ISBN-' + timestamp;
    const newBook = {
      title: 'The Great Code',
      author: 'AI Developer',
      ISBN: uniqueISBN,
      publicationDate: '2025-01-01',
      genre: 'Tech',
      copies: 5
    };

    let bookId;
    try {
        const bookRes = await axios.post(`${API_URL}/books`, newBook, { headers: adminHeaders });
        bookId = bookRes.data._id;
        console.log('✅ Admin Added Book:', bookRes.data.title);
    } catch (e) {
        console.error('❌ Failed to add book', e.response?.status, e.response?.data);
        // If this fails, we can't continue much, but let's try
    }

    // 6. Member Borrow Book
    if (bookId) {
        console.log('6. Member Borrowing Book...');
        try {
            await axios.post(`${API_URL}/borrow`, { bookId }, { headers: memberHeaders });
            console.log('✅ Member Borrowed Book');
        } catch (e) {
            console.error('❌ Failed to borrow book', e.response?.status, e.response?.data);
        }
    }

    // 7. Check Availability
    console.log('7. Checking Availability...');
    try {
        const stats = await axios.get(`${API_URL}/reports/book-availability`, { headers: adminHeaders });
        console.log('✅ Book Availability:', stats.data);
    } catch (e) {
        console.error('❌ Failed to get availability', e.response?.status, e.response?.data);
    }

    // 8. GraphQL Query
    console.log('8. GraphQL Query...');
    const query = `
      query {
        getBooks {
            title
            author
        }
      }
    `;
    try {
        const gqlRes = await axios.post(GRAPHQL_URL, { query }, { headers: memberHeaders }); 
        console.log('✅ GraphQL getBooks:', gqlRes.data.data && gqlRes.data.data.getBooks ? gqlRes.data.data.getBooks.length : 'Error', gqlRes.data.errors);
    } catch (e) {
        console.error('❌ GraphQL Failed', e.response?.status, e.response?.data);
    }

    // 9. Return Book
    if (bookId) {
        console.log('9. Returning Book...');
        try {
            await axios.post(`${API_URL}/borrow/return`, { bookId }, { headers: memberHeaders });
            console.log('✅ Member Returned Book');
        } catch (e) {
            console.error('❌ Failed to return book', e.response?.status, e.response?.data);
        }
    }

    console.log('--- TESTS COMPLETED ---');

  } catch (err) {
    console.error('Test Script Error AT STEP:', err.stack);
    if (axios.isAxiosError(err)) {
        console.error('Axios Response:', err.response?.status, err.response?.data);
    }
  }
};

runTests();

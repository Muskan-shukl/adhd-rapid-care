import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const AdminUsers = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          {/* Stats Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Users</h2>
                <p className="text-sm text-gray-500 mt-1">Find all platform users here</p>
              </div>
              <div className="flex items-center space-x-3">
                <button className="flex items-center px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Export CSV
                </button>
                <button className="flex items-center px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Invite customer
                </button>
              </div>
            </div>
          </div>

          {/* Metric cards - now separated */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">General customers</h3>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">+2.15%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">11,450</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Admins</h3>
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full font-medium">-0.84%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">812</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Creators</h3>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">+1.19%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">83</p>
            </div>
          </div>


          {/* Additional Stats */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">All customers (11,348)</span>
              <div className="flex items-center space-x-4">
                <button className="text-sm text-gray-600 hover:text-gray-900">All</button>
                <button className="text-sm text-gray-600 hover:text-gray-900">Active</button>
                <button className="text-sm text-gray-600 hover:text-gray-900">Inactive</button>
                <button className="text-sm text-gray-600 hover:text-gray-900">Pending</button>
                <div className="flex items-center space-x-2">
                  <input type="search" placeholder="Search" className="px-3 py-1 text-sm border border-gray-300 rounded-md" />
                  <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">Filters</button>
                </div>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Teams</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=1" alt="Olivia Rhye" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Olivia Rhye</div>
                          <div className="text-sm text-gray-500">@olivia</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">Product Designer</td>
                    <td className="px-4 py-3 text-sm text-gray-600">olivia@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">Design</span>
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">Product</span>
                        <span className="text-xs text-gray-500">+4</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 bg-blue-500 hover:bg-blue-600 transition-colors cursor-pointer text-white">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-blue-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=2" alt="Phoenix Baker" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">Phoenix Baker</div>
                          <div className="text-sm text-blue-100">@phoenix</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-200 text-blue-800">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">Product Manager</td>
                    <td className="px-4 py-3 text-sm text-blue-100">phoenix@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-blue-200 text-blue-800 rounded">Product</span>
                        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-800 rounded">Software</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-white hover:text-blue-100">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=3" alt="Lana Steiner" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Lana Steiner</div>
                          <div className="text-sm text-gray-500">@lana</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">Frontend Developer</td>
                    <td className="px-4 py-3 text-sm text-gray-600">lana@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">Frontend</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=4" alt="Demi Wilkinson" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Demi Wilkinson</div>
                          <div className="text-sm text-gray-500">@demi</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">Backend Developer</td>
                    <td className="px-4 py-3 text-sm text-gray-600">demi@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded">Backend</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=5" alt="Candice Wu" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Candice Wu</div>
                          <div className="text-sm text-gray-500">@candice</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        <div className="w-1.5 h-1.5 bg-gray-500 rounded-full mr-1"></div>
                        Offline
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">UX Designer</td>
                    <td className="px-4 py-3 text-sm text-gray-600">candice@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">Design</span>
                        <span className="px-2 py-1 text-xs bg-pink-100 text-pink-800 rounded">Research</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=6" alt="Natali Craig" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Natali Craig</div>
                          <div className="text-sm text-gray-500">@natali</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">Product Designer</td>
                    <td className="px-4 py-3 text-sm text-gray-600">natali@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">Design</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 mr-3">
                          <img className="h-8 w-8 rounded-full object-cover" src="https://i.pravatar.cc/150?img=7" alt="Drew Cano" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">Drew Cano</div>
                          <div className="text-sm text-gray-500">@drew</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
                        Active
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">UX Researcher</td>
                    <td className="px-4 py-3 text-sm text-gray-600">drew@untitledui.com</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        <span className="px-2 py-1 text-xs bg-pink-100 text-pink-800 rounded">Research</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-gray-400 hover:text-gray-600">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
              <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                Previous
              </button>
              <button className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to <span className="font-medium">10</span> of{' '}
                  <span className="font-medium">97</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                    <span className="sr-only">Previous</span>
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    1
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    2
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    3
                  </button>
                  <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                    <span className="sr-only">Next</span>
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminUsers; 